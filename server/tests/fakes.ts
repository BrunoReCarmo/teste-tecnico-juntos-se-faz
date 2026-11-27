import { User, type UserSnapshot } from '@/modules/auth/domain/entities/user.entity';
import type { AccessToken, TokenClaims } from '@/modules/auth/domain/models/auth.model';
import type { PasswordHasher } from '@/modules/auth/domain/ports/password-hasher.port';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';

export const VALID_PASSWORD = 'Senha@123';

export function makeUser(overrides: Partial<UserSnapshot> = {}): User {
  return User.restore({
    id: 'user-1',
    name: 'Maria Silva',
    email: 'maria@example.com',
    passwordHash: 'hashed:Senha@123',
    isActive: true,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  });
}

/** Hasher fake determinístico: `hash(x) = "hashed:" + x`. */
export class FakePasswordHasher implements PasswordHasher {
  readonly compareCalls: Array<{ plainText: string; hash: string }> = [];

  async hash(plainText: string): Promise<string> {
    return `hashed:${plainText}`;
  }

  async compare(plainText: string, hash: string): Promise<boolean> {
    this.compareCalls.push({ plainText, hash });
    return hash === `hashed:${plainText}`;
  }
}

export class FakeTokenService implements TokenService {
  readonly issued: TokenClaims[] = [];

  async issue(claims: TokenClaims): Promise<AccessToken> {
    this.issued.push(claims);
    return { value: `token-for-${claims.sub}`, expiresInSeconds: 3600 };
  }
}
