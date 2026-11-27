import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { describe, expect, it, vi } from 'vitest';
import {
  BcryptPasswordHasher,
  type BcryptLike,
} from '@/modules/auth/adapters/out/crypto/bcrypt-password-hasher';
import { JwtTokenService } from '@/modules/auth/adapters/out/token/jwt-token-service';

function makeBcryptStub(compareResult: boolean) {
  const stub = {
    hash: vi.fn<BcryptLike['hash']>(async (data) => `stub-hash:${data}`),
    compare: vi.fn<BcryptLike['compare']>(async () => compareResult),
  };
  return stub;
}

describe('BcryptPasswordHasher', () => {
  it('delega para bcrypt.compare e retorna true quando o hash confere', async () => {
    const lib = makeBcryptStub(true);
    const hasher = new BcryptPasswordHasher(10, lib);

    await expect(hasher.compare('Senha@123', '$2b$10$hash')).resolves.toBe(true);
    expect(lib.compare).toHaveBeenCalledWith('Senha@123', '$2b$10$hash');
  });

  it('retorna false quando bcrypt.compare é falso', async () => {
    const hasher = new BcryptPasswordHasher(10, makeBcryptStub(false));
    await expect(hasher.compare('errada', '$2b$10$hash')).resolves.toBe(false);
  });

  it('usa o número de salt rounds configurado', async () => {
    const lib = makeBcryptStub(true);
    await new BcryptPasswordHasher(12, lib).hash('Senha@123');
    expect(lib.hash).toHaveBeenCalledWith('Senha@123', 12);
  });

  it('funciona com a biblioteca bcrypt real', async () => {
    const hasher = new BcryptPasswordHasher(4, bcrypt);
    const hash = await hasher.hash('Senha@123');

    expect(hash).not.toBe('Senha@123');
    await expect(hasher.compare('Senha@123', hash)).resolves.toBe(true);
    await expect(hasher.compare('Senha@124', hash)).resolves.toBe(false);
  });
});

describe('JwtTokenService', () => {
  it('emite JWT assinado com subject, e-mail e expiração', async () => {
    const service = new JwtTokenService('test-secret', 900);
    const token = await service.issue({ sub: 'user-1', email: 'maria@example.com' });

    expect(token.expiresInSeconds).toBe(900);

    const payload = jwt.verify(token.value, 'test-secret', { algorithms: ['HS256'] });
    if (typeof payload === 'string') {
      throw new Error('payload inesperado');
    }
    expect(payload.sub).toBe('user-1');
    expect(payload.email).toBe('maria@example.com');
    expect((payload.exp ?? 0) - (payload.iat ?? 0)).toBe(900);
  });
});
