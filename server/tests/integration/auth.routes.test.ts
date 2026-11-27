import bcrypt from 'bcrypt';
import type { Express } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '@/app';
import { BcryptPasswordHasher } from '@/modules/auth/adapters/out/crypto/bcrypt-password-hasher';
import { InMemoryRefreshTokenRepository } from '@/modules/auth/adapters/out/persistence/in-memory-refresh-token.repository';
import { InMemoryUserRepository } from '@/modules/auth/adapters/out/persistence/in-memory-user.repository';
import { JwtTokenService } from '@/modules/auth/adapters/out/token/jwt-token-service';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';
import { FakePasswordHasher, FakeTokenService, makeUser, VALID_PASSWORD } from '../fakes';

const JWT_SECRET = 'integration-secret';
const JWT_REFRESH_SECRET = 'integration-refresh-secret';

function extractCookieHeader(setCookieHeader: string[] | string | undefined): string {
  const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : setCookieHeader ? [setCookieHeader] : [];
  return cookies.map((entry) => entry.split(';')[0]).join('; ');
}

describe('Auth & Store HTTP flow (integração, sem banco)', () => {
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
        refreshTokenRepository: new InMemoryRefreshTokenRepository(),
        passwordHasher,
        tokenService: new JwtTokenService(JWT_SECRET, 900, JWT_REFRESH_SECRET, 604800),
      },
    });
  });

  it('200: login retorna accessToken no body e refresh_token em cookie HttpOnly', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ email: 'MARIA@example.com', password: VALID_PASSWORD })
      .expect(200);

    expect(response.body).toMatchObject({
      tokenType: 'Bearer',
      expiresIn: 900,
      user: { id: 'user-1', name: 'Maria Silva', email: 'maria@example.com' },
    });
    expect(response.body).not.toHaveProperty('refreshToken');
    expect(response.body).not.toHaveProperty('user.passwordHash');

    const rawCookies = response.headers['set-cookie'];
    const cookieHeader = Array.isArray(rawCookies) ? rawCookies.join(';') : String(rawCookies ?? '');
    expect(cookieHeader).toContain('refresh_token=');
    expect(cookieHeader).toContain('HttpOnly');

    const payload = jwt.verify(response.body.accessToken, JWT_SECRET);
    expect(typeof payload === 'object' && payload.sub).toBe('user-1');
  });

  it('rotaciona token via POST /auth/refresh e invalida após POST /auth/logout', async () => {
    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@example.com', password: VALID_PASSWORD })
      .expect(200);

    const firstCookie = extractCookieHeader(loginRes.headers['set-cookie']);

    const refreshRes = await request(app)
      .post('/auth/refresh')
      .set('Cookie', firstCookie)
      .expect(200);

    expect(refreshRes.body.accessToken).not.toBe(loginRes.body.accessToken);
    expect(refreshRes.body.user.email).toBe('maria@example.com');

    // Token antigo foi revogado na rotação
    await request(app).post('/auth/refresh').set('Cookie', firstCookie).expect(401);

    // Logout revoga o novo token
    const rotatedCookie = extractCookieHeader(refreshRes.headers['set-cookie']);
    await request(app).post('/auth/logout').set('Cookie', rotatedCookie).expect(204);
    await request(app).post('/auth/refresh').set('Cookie', rotatedCookie).expect(401);
  });

  it('GET /auth/me exige Bearer token válido (requireAuth)', async () => {
    await request(app).get('/auth/me').expect(401);
    await request(app).get('/auth/me').set('Authorization', 'Bearer token-invalido').expect(401);

    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@example.com', password: VALID_PASSWORD })
      .expect(200);

    const meRes = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.accessToken}`)
      .expect(200);

    expect(meRes.body).toEqual({
      user: { id: 'user-1', name: 'Maria Silva', email: 'maria@example.com' },
    });
  });

  it('GET /store/status funciona com e sem autenticação (optionalAuth)', async () => {
    const publicRes = await request(app).get('/store/status').expect(200);
    expect(publicRes.body).toEqual({
      store: 'Juntos se Faz',
      isAuthenticated: false,
      userId: null,
    });

    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@example.com', password: VALID_PASSWORD })
      .expect(200);

    const authRes = await request(app)
      .get('/store/status')
      .set('Authorization', `Bearer ${loginRes.body.accessToken}`)
      .expect(200);

    expect(authRes.body).toEqual({
      store: 'Juntos se Faz',
      isAuthenticated: true,
      userId: 'user-1',
    });

    await request(app).get('/store/status').set('Authorization', 'Bearer expirado').expect(401);
  });

  it('401: senha inválida e usuário inexistente devolvem a mesma resposta', async () => {
    const wrongPass = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@example.com', password: 'SenhaErrada' })
      .expect(401);

    const unknownUser = await request(app)
      .post('/auth/login')
      .send({ email: 'ninguem@example.com', password: VALID_PASSWORD })
      .expect(401);

    expect(wrongPass.body).toEqual({ error: { code: 'INVALID_CREDENTIALS', message: 'E-mail ou senha inválidos.' } });
    expect(unknownUser.body).toEqual(wrongPass.body);
  });

  it('403: usuário inativo', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ email: 'inativo@example.com', password: VALID_PASSWORD })
      .expect(403);

    expect(response.body.error.code).toBe('USER_INACTIVE');
  });

  it('201: POST /auth/register cria usuário, retorna sessão e rejeita e-mail duplicado com 409', async () => {
    const createRes = await request(app)
      .post('/auth/register')
      .send({ name: 'João Novo', email: 'joao.novo@example.com', password: VALID_PASSWORD })
      .expect(201);

    expect(createRes.body).toMatchObject({
      tokenType: 'Bearer',
      user: { name: 'João Novo', email: 'joao.novo@example.com' },
    });
    expect(createRes.headers['set-cookie']).toBeDefined();

    const dupRes = await request(app)
      .post('/auth/register')
      .send({ name: 'Outro João', email: 'JOAO.NOVO@example.com', password: VALID_PASSWORD })
      .expect(409);

    expect(dupRes.body.error.code).toBe('EMAIL_ALREADY_IN_USE');
  });

  it('PATCH /auth/password valida senha atual, atualiza o hash e exige a nova senha no próximo login', async () => {
    await request(app)
      .patch('/auth/password')
      .send({ currentPassword: VALID_PASSWORD, newPassword: 'NovaSenha@123' })
      .expect(401);

    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@example.com', password: VALID_PASSWORD })
      .expect(200);
    const token = loginRes.body.accessToken as string;

    // Senha atual incorreta -> 401
    await request(app)
      .patch('/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'SenhaErrada@1', newPassword: 'NovaSenha@123' })
      .expect(401);

    // Senha atual correta -> 200
    const changeRes = await request(app)
      .patch('/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: VALID_PASSWORD, newPassword: 'NovaSenha@123' })
      .expect(200);
    expect(changeRes.body.message).toBe('Senha atualizada com sucesso.');

    // Senha antiga não funciona mais; nova senha funciona
    await request(app)
      .post('/auth/login')
      .send({ email: 'maria@example.com', password: VALID_PASSWORD })
      .expect(401);

    await request(app)
      .post('/auth/login')
      .send({ email: 'maria@example.com', password: 'NovaSenha@123' })
      .expect(200);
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
      findById: async () => null,
      create: async () => undefined,
      updatePassword: async () => undefined,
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
