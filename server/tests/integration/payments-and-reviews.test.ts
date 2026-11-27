import type { Express } from 'express';
import request from 'supertest';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '@/app';
import { PRODUCTS_SEED_DATA } from '@/config/products.seed-data';
import { InMemoryUserRepository } from '@/modules/auth/adapters/out/persistence/in-memory-user.repository';
import { ResilientPaymentGateway } from '@/modules/payments/adapters/out/gateways/resilient-payment.gateway';
import { InMemoryTransactionRepository } from '@/modules/payments/adapters/out/persistence/in-memory-transaction.repository';
import { PaymentFailedError } from '@/modules/payments/domain/errors/payment.errors';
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

  it('GET /transactions exige autenticação e POST /checkout registra transação no histórico', async () => {
    await request(app).get('/transactions').expect(401);

    const watch = PRODUCTS_SEED_DATA[0];
    const checkoutRes = await request(app)
      .post('/checkout')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ items: [{ productId: watch.id, quantity: 1 }] })
      .expect(200);

    expect(checkoutRes.body.transaction).toMatchObject({
      status: 'APPROVED',
      amountCents: watch.priceCents,
      currency: 'BRL',
    });

    const listRes = await request(app)
      .get('/transactions')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(listRes.body.transactions).toHaveLength(1);
    expect(listRes.body.transactions[0].id).toBe(checkoutRes.body.transaction.id);
  });
});
