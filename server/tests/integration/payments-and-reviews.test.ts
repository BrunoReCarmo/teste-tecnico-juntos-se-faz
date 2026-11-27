import type { Express } from 'express';
import request from 'supertest';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '@/app';
import { PRODUCTS_SEED_DATA } from '@/config/products.seed-data';
import { InMemoryUserRepository } from '@/modules/auth/adapters/out/persistence/in-memory-user.repository';
import { JuntosSeFazGateway } from '@/modules/payments/adapters/out/gateways/juntos-se-faz.gateway';
import { PagsmileGateway } from '@/modules/payments/adapters/out/gateways/pagsmile.gateway';
import { ResilientPaymentGateway } from '@/modules/payments/adapters/out/gateways/resilient-payment.gateway';
import { InMemoryTransactionRepository } from '@/modules/payments/adapters/out/persistence/in-memory-transaction.repository';
import {
  PaymentFailedError,
  PaymentGatewayUnavailableError,
} from '@/modules/payments/domain/errors/payment.errors';
import type { PaymentGatewayPort } from '@/modules/payments/domain/ports/payment-gateway.port';
import { InMemoryProductRepository } from '@/modules/products/adapters/out/persistence/in-memory-product.repository';
import { FakePasswordHasher, FakeTokenService, makeUser, VALID_PASSWORD } from '../fakes';

describe('ResilientPaymentGateway (primary -> fallback)', () => {
  const sampleCharge = {
    userId: 'user-1',
    amountCents: 189900,
    currency: 'BRL',
    items: [],
  };

  it('usa o gateway primário quando disponível', async () => {
    const primary: PaymentGatewayPort = {
      charge: vi.fn(async () => ({ externalRef: 'TX-PRIMARY', status: 'APPROVED' as const })),
    };
    const fallback: PaymentGatewayPort = {
      charge: vi.fn(async () => ({ externalRef: 'TX-FALLBACK', status: 'APPROVED' as const })),
    };

    const result = await new ResilientPaymentGateway(primary, fallback).charge(sampleCharge);
    expect(result.externalRef).toBe('TX-PRIMARY');
    expect(fallback.charge).not.toHaveBeenCalled();
  });

  it('aciona o gateway fallback automaticamente quando o primário falha', async () => {
    const primary: PaymentGatewayPort = {
      charge: vi.fn(async () => {
        throw new Error('primary timeout');
      }),
    };
    const fallback: PaymentGatewayPort = {
      charge: vi.fn(async () => ({ externalRef: 'TX-FALLBACK', status: 'APPROVED' as const })),
    };

    const result = await new ResilientPaymentGateway(primary, fallback).charge(sampleCharge);
    expect(result.externalRef).toBe('TX-FALLBACK');
    expect(fallback.charge).toHaveBeenCalledTimes(1);
  });

  it('lança PaymentFailedError quando ambos os gateways falham sem expor detalhes internos', async () => {
    const failing: PaymentGatewayPort = {
      charge: vi.fn(async () => {
        throw new Error('secret gateway url down');
      }),
    };

    await expect(new ResilientPaymentGateway(failing, failing).charge(sampleCharge)).rejects.toBeInstanceOf(
      PaymentFailedError,
    );
  });

  it('recusa silenciosamente aprovar quando nenhum gateway possui URL/credenciais e sandboxMode está desativado', async () => {
    const primary = new JuntosSeFazGateway({ apiUrl: undefined, apiKey: undefined });
    const fallback = new PagsmileGateway({ apiUrl: undefined, appId: undefined, securityKey: undefined });

    await expect(new ResilientPaymentGateway(primary, fallback).charge(sampleCharge)).rejects.toBeInstanceOf(
      PaymentGatewayUnavailableError,
    );
  });

  it('aprova em modo sandbox explícito quando nenhum gateway está configurado', async () => {
    const primary = new JuntosSeFazGateway({ apiUrl: undefined, apiKey: undefined });
    const fallback = new PagsmileGateway({ apiUrl: undefined, appId: undefined, securityKey: undefined });

    const result = await new ResilientPaymentGateway(primary, fallback, { sandboxMode: true }).charge(sampleCharge);
    expect(result.status).toBe('APPROVED');
    expect(result.externalRef).toMatch(/^TX-SANDBOX-/);
  });

  it('JuntosSeFazGateway chama POST /payments com Bearer Auth e valor decimal', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({ id: 'payments_abc123', status: 'approved', simulated: true }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    try {
      const gateway = new JuntosSeFazGateway({
        apiUrl: 'https://www.juntosefaz.com.br/gateway/api/v1/',
        apiKey: 'secret-token',
      });
      const result = await gateway.charge({ ...sampleCharge, paymentMethod: 'PIX' });

      expect(result).toEqual({ externalRef: 'payments_abc123', status: 'APPROVED' });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://www.juntosefaz.com.br/gateway/api/v1/payments',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({ Authorization: 'Bearer secret-token' }),
        }),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('PagsmileGateway chama POST /trade/create com Basic Auth e valida code 10000', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({ code: '10000', msg: 'Success', trade_no: 'PS-999888' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    try {
      const gateway = new PagsmileGateway({
        apiUrl: 'https://gateway-test.pagsmile.com',
        appId: 'my_app',
        securityKey: 'my_secret',
      });
      const result = await gateway.charge({ ...sampleCharge, paymentMethod: 'PIX' });

      const expectedBasic = `Basic ${Buffer.from('my_app:my_secret').toString('base64')}`;
      expect(result).toEqual({ externalRef: 'PS-999888', status: 'APPROVED' });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://gateway-test.pagsmile.com/trade/create',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({ Authorization: expectedBasic }),
        }),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('Product Detail, Reviews, Transactions & Checkout (integração)', () => {
  let app: Express;
  let accessToken: string;

  beforeAll(async () => {
    const tokenService = new FakeTokenService();
    app = createApp({
      auth: {
        userRepository: new InMemoryUserRepository([makeUser()]),
        passwordHasher: new FakePasswordHasher(),
        tokenService,
      },
      productRepository: new InMemoryProductRepository(),
      transactionRepository: new InMemoryTransactionRepository([]),
      paymentGateway: {
        charge: async () => ({ externalRef: 'TX-TEST-001', status: 'APPROVED' }),
      },
    });

    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@example.com', password: VALID_PASSWORD })
      .expect(200);
    accessToken = loginRes.body.accessToken as string;
  });

  it('GET /products/:slug retorna o produto com avaliações mockadas', async () => {
    const res = await request(app).get('/products/apple-watch-series-9').expect(200);
    expect(res.body.product.slug).toBe('apple-watch-series-9');
    expect(res.body.reviews.length).toBeGreaterThanOrEqual(2);
  });

  it('GET /transactions exige autenticação e POST /checkout enfileira pagamento (202) até aprovação', async () => {
    await request(app).get('/transactions').expect(401);

    // Validação de cartão ausente quando paymentMethod = CREDIT_CARD
    const invalidRes = await request(app)
      .post('/checkout')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        items: [{ productId: PRODUCTS_SEED_DATA[0].id, quantity: 1 }],
        paymentMethod: 'CREDIT_CARD',
      })
      .expect(400);
    expect(invalidRes.body.error.code).toBe('VALIDATION_ERROR');
    expect(invalidRes.body.error.details.length).toBeGreaterThan(0);

    const watch = PRODUCTS_SEED_DATA[0];
    const checkoutRes = await request(app)
      .post('/checkout')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ items: [{ productId: watch.id, quantity: 1 }], paymentMethod: 'PIX' })
      .expect(202);

    expect(checkoutRes.body.queueStatus).toBe('QUEUED');
    expect(checkoutRes.body.transaction).toMatchObject({
      status: 'PENDING',
      amountCents: watch.priceCents,
      currency: 'BRL',
    });

    // Aguarda a fila assíncrona processar o pagamento
    await new Promise((resolve) => setTimeout(resolve, 20));

    const statusRes = await request(app)
      .get(`/transactions/${checkoutRes.body.transaction.id as string}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(statusRes.body.transaction.status).toBe('APPROVED');

    const listRes = await request(app)
      .get('/transactions?page=1&limit=5')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(listRes.body.transactions).toHaveLength(1);
    expect(listRes.body.pagination).toMatchObject({ page: 1, limit: 5, total: 1 });
  });
});
