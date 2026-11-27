import { createHash } from 'node:crypto';
import { InvalidCredentialsError, UserInactiveError } from '@/modules/auth/domain/errors/auth.errors';
import type { LoginCommand, LoginResult } from '@/modules/auth/domain/models/auth.model';
import type { PasswordHasher } from '@/modules/auth/domain/ports/password-hasher.port';
import type { RefreshTokenRepository } from '@/modules/auth/domain/ports/refresh-token-repository.port';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';
import { Email } from '@/modules/auth/domain/value-objects/email';

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export class LoginUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
    private readonly refreshTokens: RefreshTokenRepository,
  ) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    const email = Email.create(command.email);

    const user = await this.users.findByEmail(email);
    if (user === null) {
      throw new InvalidCredentialsError();
    }

    const passwordMatches = await this.passwordHasher.compare(command.password, user.passwordHash);
    if (!passwordMatches) {
      throw new InvalidCredentialsError();
    }

    if (!user.canAuthenticate()) {
      throw new UserInactiveError();
    }

    const claims = { sub: user.id, email: user.email.value };
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.issue(claims),
      this.tokenService.issueRefreshToken(claims),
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
