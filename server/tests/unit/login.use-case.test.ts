import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryRefreshTokenRepository } from '@/modules/auth/adapters/out/persistence/in-memory-refresh-token.repository';
import { InMemoryUserRepository } from '@/modules/auth/adapters/out/persistence/in-memory-user.repository';
import { LoginUseCase } from '@/modules/auth/application/use-cases/login.use-case';
import { RefreshTokenUseCase } from '@/modules/auth/application/use-cases/refresh-token.use-case';
import {
  InvalidCredentialsError,
  InvalidEmailError,
  InvalidTokenError,
  UserInactiveError,
} from '@/modules/auth/domain/errors/auth.errors';
import { FakePasswordHasher, FakeTokenService, makeUser, VALID_PASSWORD } from '../fakes';

describe('LoginUseCase & RefreshTokenUseCase', () => {
  let repository: InMemoryUserRepository;
  let refreshTokens: InMemoryRefreshTokenRepository;
  let hasher: FakePasswordHasher;
  let tokens: FakeTokenService;
  let loginUseCase: LoginUseCase;
  let refreshUseCase: RefreshTokenUseCase;

  beforeEach(() => {
    repository = new InMemoryUserRepository([makeUser()]);
    refreshTokens = new InMemoryRefreshTokenRepository();
    hasher = new FakePasswordHasher();
    tokens = new FakeTokenService();
    loginUseCase = new LoginUseCase(repository, hasher, tokens, refreshTokens);
    refreshUseCase = new RefreshTokenUseCase(repository, tokens, refreshTokens);
  });

  it('autentica com credenciais válidas e retorna access token + refresh token', async () => {
    const result = await loginUseCase.execute({ email: 'maria@example.com', password: VALID_PASSWORD });

    expect(result).toMatchObject({
      tokenType: 'Bearer',
      expiresIn: 900,
      user: { id: 'user-1', name: 'Maria Silva', email: 'maria@example.com' },
    });
    expect(result.accessToken).toContain('access:user-1');
    expect(result.refreshToken.value).toContain('refresh:user-1');
    expect(tokens.issued).toEqual([{ sub: 'user-1', email: 'maria@example.com' }]);
  });

  it('normaliza o e-mail antes de consultar o repositório', async () => {
    const result = await loginUseCase.execute({ email: '  MARIA@example.com ', password: VALID_PASSWORD });
    expect(result.user.email).toBe('maria@example.com');
  });

  it('rotaciona o refresh token e bloqueia reuso do token antigo', async () => {
    const first = await loginUseCase.execute({ email: 'maria@example.com', password: VALID_PASSWORD });
    const refreshed = await refreshUseCase.execute(first.refreshToken.value);

    expect(refreshed.accessToken).not.toBe(first.accessToken);
    expect(refreshed.refreshToken.value).not.toBe(first.refreshToken.value);

    await expect(refreshUseCase.execute(first.refreshToken.value)).rejects.toBeInstanceOf(InvalidTokenError);
  });

  it('falha com senha inválida sem emitir token', async () => {
    await expect(loginUseCase.execute({ email: 'maria@example.com', password: 'errada' })).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
    expect(hasher.compareCalls).toHaveLength(1);
    expect(tokens.issued).toHaveLength(0);
  });

  it('falha com usuário inexistente usando o mesmo erro (sem enumeração)', async () => {
    const error = await loginUseCase
      .execute({ email: 'ninguem@example.com', password: VALID_PASSWORD })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(InvalidCredentialsError);
    expect(hasher.compareCalls).toHaveLength(0);
    expect(tokens.issued).toHaveLength(0);
  });

  it('bloqueia usuário inativo mesmo com senha correta', async () => {
    repository.save(makeUser({ id: 'user-2', email: 'inativo@example.com', isActive: false }));

    await expect(loginUseCase.execute({ email: 'inativo@example.com', password: VALID_PASSWORD })).rejects.toBeInstanceOf(
      UserInactiveError,
    );
    expect(tokens.issued).toHaveLength(0);
  });

  it('rejeita e-mail mal formatado', async () => {
    await expect(loginUseCase.execute({ email: 'invalido', password: VALID_PASSWORD })).rejects.toBeInstanceOf(
      InvalidEmailError,
    );
  });
});
