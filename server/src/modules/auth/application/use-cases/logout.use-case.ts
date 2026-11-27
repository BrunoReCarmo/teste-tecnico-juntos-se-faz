import type { RefreshTokenRepository } from '@/modules/auth/domain/ports/refresh-token-repository.port';
import { hashToken } from './login.use-case';

export class LogoutUseCase {
  constructor(private readonly refreshTokens: RefreshTokenRepository) {}

  async execute(rawRefreshToken: string | undefined): Promise<void> {
    if (rawRefreshToken === undefined || rawRefreshToken.trim().length === 0) {
      return;
    }
    await this.refreshTokens.revokeByTokenHash(hashToken(rawRefreshToken));
  }
}
