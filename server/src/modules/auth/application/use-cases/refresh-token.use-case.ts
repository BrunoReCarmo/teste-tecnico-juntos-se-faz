import { InvalidTokenError, UserInactiveError } from '@/modules/auth/domain/errors/auth.errors';
import type { LoginResult } from '@/modules/auth/domain/models/auth.model';
import type { RefreshTokenRepository } from '@/modules/auth/domain/ports/refresh-token-repository.port';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';
import { hashToken } from './login.use-case';

export class RefreshTokenUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly tokenService: TokenService,
    private readonly refreshTokens: RefreshTokenRepository,
  ) {}

  async execute(rawRefreshToken: string): Promise<LoginResult> {
    if (rawRefreshToken.trim().length === 0) {
      throw new InvalidTokenError();
    }

    const claims = await this.tokenService.verifyRefreshToken(rawRefreshToken);
    const tokenHash = hashToken(rawRefreshToken);
    const stored = await this.refreshTokens.findByTokenHash(tokenHash);

    if (stored === null || stored.revokedAt !== null || stored.expiresAt.getTime() <= Date.now()) {
      throw new InvalidTokenError();
    }

    const user = await this.users.findById(claims.sub);
    if (user === null) {
      throw new InvalidTokenError();
    }

    if (!user.canAuthenticate()) {
      throw new UserInactiveError();
    }

    // Rotação: revoga o refresh token usado e emite um novo par.
    await this.refreshTokens.revokeByTokenHash(tokenHash);

    const nextClaims = { sub: user.id, email: user.email.value };
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.issue(nextClaims),
      this.tokenService.issueRefreshToken(nextClaims),
    ]);

    await this.refreshTokens.save({
      tokenHash: hashToken(refreshToken.value),
      userId: user.id,
      expiresAt: new Date(Date.now() + refreshToken.expiresInSeconds * 1000),
      revokedAt: null,
    });

    return {
      accessToken: accessToken.value,
      tokenType: 'Bearer',
      expiresIn: accessToken.expiresInSeconds,
      user: user.toAuthenticatedUser(),
      refreshToken,
    };
  }
}
