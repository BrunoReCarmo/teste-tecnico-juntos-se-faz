import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryUserRepository } from '@/modules/auth/adapters/out/persistence/in-memory-user.repository';
import { LoginUseCase } from '@/modules/auth/application/use-cases/login.use-case';
import {
  InvalidCredentialsError,
  InvalidEmailError,
  UserInactiveError,
} from '@/modules/auth/domain/errors/auth.errors';
import { FakePasswordHasher, FakeTokenService, makeUser, VALID_PASSWORD } from '../fakes';

describe('LoginUseCase', () => {
  let repository: InMemoryUserRepository;
  let hasher: FakePasswordHasher;
  let tokens: FakeTokenService;
  let useCase: LoginUseCase;

  beforeEach(() => {
    repository = new InMemoryUserRepository([makeUser()]);
    hasher = new FakePasswordHasher();
    tokens = new FakeTokenService();
    useCase = new LoginUseCase(repository, hasher, tokens);
  });

  it('autentica com credenciais válidas e retorna token tipado', async () => {
    const result = await useCase.execute({ email: 'maria@example.com', password: VALID_PASSWORD });

    expect(result).toEqual({
      accessToken: 'token-for-user-1',
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: { id: 'user-1', name: 'Maria Silva', email: 'maria@example.com' },
    });
    expect(tokens.issued).toEqual([{ sub: 'user-1', email: 'maria@example.com' }]);
  });

  it('normaliza o e-mail antes de consultar o repositório', async () => {
    const result = await useCase.execute({ email: '  MARIA@example.com ', password: VALID_PASSWORD });
    expect(result.user.email).toBe('maria@example.com');
  });

  it('falha com senha inválida sem emitir token', async () => {
    await expect(useCase.execute({ email: 'maria@example.com', password: 'errada' })).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
    expect(hasher.compareCalls).toHaveLength(1);
    expect(tokens.issued).toHaveLength(0);
  });

  it('falha com usuário inexistente usando o mesmo erro (sem enumeração)', async () => {
    const error = await useCase
      .execute({ email: 'ninguem@example.com', password: VALID_PASSWORD })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(InvalidCredentialsError);
    expect(hasher.compareCalls).toHaveLength(0);
    expect(tokens.issued).toHaveLength(0);
  });

  it('bloqueia usuário inativo mesmo com senha correta', async () => {
    repository.save(makeUser({ id: 'user-2', email: 'inativo@example.com', isActive: false }));

    await expect(useCase.execute({ email: 'inativo@example.com', password: VALID_PASSWORD })).rejects.toBeInstanceOf(
      UserInactiveError,
    );
    expect(tokens.issued).toHaveLength(0);
  });

  it('rejeita e-mail mal formatado', async () => {
    await expect(useCase.execute({ email: 'invalido', password: VALID_PASSWORD })).rejects.toBeInstanceOf(
      InvalidEmailError,
    );
  });
});
