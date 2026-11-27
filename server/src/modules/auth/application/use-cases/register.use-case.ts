import { randomUUID } from 'node:crypto';
import { hashToken } from '@/modules/auth/application/use-cases/login.use-case';
import { User } from '@/modules/auth/domain/entities/user.entity';
import { EmailAlreadyInUseError } from '@/modules/auth/domain/errors/auth.errors';
import type { LoginResult, RegisterCommand } from '@/modules/auth/domain/models/auth.model';
import type { PasswordHasher } from '@/modules/auth/domain/ports/password-hasher.port';
import type { RefreshTokenRepository } from '@/modules/auth/domain/ports/refresh-token-repository.port';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';
import { Email } from '@/modules/auth/domain/value-objects/email';

export class RegisterUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
    private readonly refreshTokens: RefreshTokenRepository,
  ) {}

  async execute(command: RegisterCommand): Promise<LoginResult> {
    const email = Email.create(command.email);

    const existing = await this.users.findByEmail(email);
    if (existing !== null) {
      throw new EmailAlreadyInUseError();
    }

    const passwordHash = await this.passwordHasher.hash(command.password);
    const user = User.restore({
      id: randomUUID(),
      name: command.name.trim(),
      email: email.value,
      passwordHash,
      isActive: true,
      createdAt: new Date(),
    });

    await this.users.create(user);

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
