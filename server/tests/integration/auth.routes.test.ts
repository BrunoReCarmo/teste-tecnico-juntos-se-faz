import bcrypt from 'bcrypt';
import type { Express } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '@/app';
import { BcryptPasswordHasher } from '@/modules/auth/adapters/out/crypto/bcrypt-password-hasher';
import { InMemoryUserRepository } from '@/modules/auth/adapters/out/persistence/in-memory-user.repository';
import { JwtTokenService } from '@/modules/auth/adapters/out/token/jwt-token-service';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';
import { FakePasswordHasher, FakeTokenService, makeUser, VALID_PASSWORD } from '../fakes';

const JWT_SECRET = 'integration-secret';

/**
 * Fluxo HTTP completo (rota -> controller -> caso de uso -> adaptadores) com bcrypt e JWT reais,
 * mas repositório em memória no lugar do PostgreSQL.
 */
describe('POST /auth/login (integração, sem banco)', () => {
  let app: Express;

  beforeAll(async () => {
    const passwordHasher = new BcryptPasswordHasher(4, bcrypt);
    const passwordHash = await passwordHasher.hash(VALID_PASSWORD);

    app = createApp({
      auth: {
        userRepository: new InMemoryUserRepository([
          makeUser({ passwordHash }),
          makeUser({ id: 'user-2', email: 'inativo@example.com', passwordHash, isActive: false }),
        ]),
        passwordHasher,
        tokenService: new JwtTokenService(JWT_SECRET, 3600),
      },
    });
  });

  it('200: credenciais válidas (bcrypt.compare verdadeiro) retornam token e usuário', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ email: 'MARIA@example.com', password: VALID_PASSWORD })
      .expect(200);

    expect(response.body).toMatchObject({
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: { id: 'user-1', name: 'Maria Silva', email: 'maria@example.com' },
    });
    expect(response.body).not.toHaveProperty('user.passwordHash');

    const payload = jwt.verify(response.body.accessToken, JWT_SECRET);
    expect(typeof payload === 'object' && payload.sub).toBe('user-1');
  });

  it('401: senha inválida', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@example.com', password: 'SenhaErrada' })
      .expect(401);

    expect(response.body).toEqual({ error: { code: 'INVALID_CREDENTIALS', message: 'E-mail ou senha inválidos.' } });
  });

  it('401: usuário inexistente devolve a mesma resposta da senha inválida', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ email: 'ninguem@example.com', password: VALID_PASSWORD })
      .expect(401);

    expect(response.body).toEqual({ error: { code: 'INVALID_CREDENTIALS', message: 'E-mail ou senha inválidos.' } });
  });

  it('403: usuário inativo', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ email: 'inativo@example.com', password: VALID_PASSWORD })
      .expect(403);

    expect(response.body.error.code).toBe('USER_INACTIVE');
  });

  describe('validação de entrada (400)', () => {
    it.each([
      ['corpo vazio', {}, ['email', 'password']],
      ['e-mail inválido', { email: 'nao-e-email', password: 'x' }, ['email']],
      ['senha vazia', { email: 'maria@example.com', password: '' }, ['password']],
      ['tipos errados', { email: 123, password: true }, ['email', 'password']],
      ['senha acima de 72 caracteres', { email: 'maria@example.com', password: 'a'.repeat(73) }, ['password']],
    ])('%s', async (_label, body, expectedFields) => {
      const response = await request(app).post('/auth/login').send(body).expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      const fields = (response.body.error.details as Array<{ field: string }>).map((d) => d.field);
      expect(fields.sort()).toEqual([...expectedFields].sort());
    });

    it('JSON mal formatado', async () => {
      const response = await request(app)
        .post('/auth/login')
        .set('Content-Type', 'application/json')
        .send('{"email":')
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });
});

describe('POST /auth/login (falhas de infraestrutura)', () => {
  it('500: erro inesperado do repositório não vaza detalhes', async () => {
    const failingRepository: UserRepository = {
      findByEmail: async () => {
        throw new Error('connection refused');
      },
    };
    const app = createApp({
      auth: {
        userRepository: failingRepository,
        passwordHasher: new FakePasswordHasher(),
        tokenService: new FakeTokenService(),
      },
    });

    const originalError = console.error;
    console.error = () => undefined;
    try {
      const response = await request(app)
        .post('/auth/login')
        .send({ email: 'maria@example.com', password: VALID_PASSWORD })
        .expect(500);

      expect(response.body).toEqual({ error: { code: 'INTERNAL_ERROR', message: 'Erro interno do servidor.' } });
    } finally {
      console.error = originalError;
    }
  });
});
