import type { Express } from 'express';
import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '@/app';
import { PRODUCTS_SEED_DATA } from '@/config/products.seed-data';
import { InMemoryUserRepository } from '@/modules/auth/adapters/out/persistence/in-memory-user.repository';
import { InMemoryProductRepository } from '@/modules/products/adapters/out/persistence/in-memory-product.repository';
import { FakePasswordHasher, FakeTokenService, makeUser } from '../fakes';

describe('Products & Cart Stock Validation (integração)', () => {
  let app: Express;

  beforeAll(() => {
    app = createApp({
      auth: {
        userRepository: new InMemoryUserRepository([makeUser()]),
        passwordHasher: new FakePasswordHasher(),
        tokenService: new FakeTokenService(),
      },
      productRepository: new InMemoryProductRepository(),
    });
  });

  it('GET /products retorna a lista paginada de produtos e suporta filtro por categoria/busca', async () => {
    const allRes = await request(app).get('/products').expect(200);
    expect(allRes.body.products).toHaveLength(PRODUCTS_SEED_DATA.length);
    expect(allRes.body.pagination).toMatchObject({
      page: 1,
      total: PRODUCTS_SEED_DATA.length,
      hasPrev: false,
    });

    const pagedRes = await request(app).get('/products?page=2&limit=3').expect(200);
    expect(pagedRes.body.products).toHaveLength(3);
    expect(pagedRes.body.pagination).toMatchObject({
      page: 2,
      limit: 3,
      total: PRODUCTS_SEED_DATA.length,
      hasPrev: true,
      hasNext: true,
    });

    const audioRes = await request(app).get('/products?category=audio').expect(200);
    expect(audioRes.body.products.length).toBeGreaterThan(0);
    for (const p of audioRes.body.products as Array<{ category: string }>) {
      expect(p.category).toBe('audio');
    }

    const searchRes = await request(app).get('/products?q=macbook').expect(200);
    expect(searchRes.body.products).toHaveLength(1);
    expect(searchRes.body.products[0].slug).toBe('macbook-pro-16-m3');
  });

  it('POST /cart/validate aprova quando há estoque suficiente', async () => {
    const watch = PRODUCTS_SEED_DATA[0];
    const res = await request(app)
      .post('/cart/validate')
      .send({ productId: watch.id, quantity: 2 })
      .expect(200);

    expect(res.body).toMatchObject({
      available: true,
      requestedQuantity: 2,
      remainingStock: watch.stock - 2,
      product: { id: watch.id, slug: watch.slug },
    });
  });

  it('POST /cart/validate retorna 409 OUT_OF_STOCK quando estoque é insuficiente ou zerado', async () => {
    const outOfStockProduct = PRODUCTS_SEED_DATA.find((p) => p.stock === 0);
    if (!outOfStockProduct) {
      throw new Error('esperava produto sem estoque no seed');
    }

    const zeroRes = await request(app)
      .post('/cart/validate')
      .send({ productId: outOfStockProduct.id, quantity: 1 })
      .expect(409);

    expect(zeroRes.body.error.code).toBe('OUT_OF_STOCK');
    expect(zeroRes.body.error.availableStock).toBe(0);

    const limitedProduct = PRODUCTS_SEED_DATA.find((p) => p.stock === 2);
    if (!limitedProduct) {
      throw new Error('esperava produto com estoque 2 no seed');
    }

    const overRes = await request(app)
      .post('/cart/validate')
      .send({ productId: limitedProduct.id, quantity: 3 })
      .expect(409);

    expect(overRes.body.error.code).toBe('OUT_OF_STOCK');
    expect(overRes.body.error.availableStock).toBe(2);
  });

  it('POST /cart/validate retorna 404 para produto inexistente e 400 para quantidade inválida', async () => {
    await request(app).post('/cart/validate').send({ productId: 'nao-existe', quantity: 1 }).expect(404);
    await request(app).post('/cart/validate').send({ productId: PRODUCTS_SEED_DATA[0].id, quantity: 0 }).expect(400);
  });
});
