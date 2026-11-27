import { InvalidCredentialsError, UserInactiveError } from '@/modules/auth/domain/errors/auth.errors';
import type { LoginCommand, LoginResult } from '@/modules/auth/domain/models/auth.model';
import type { PasswordHasher } from '@/modules/auth/domain/ports/password-hasher.port';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';
import { Email } from '@/modules/auth/domain/value-objects/email';

export class LoginUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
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

    const token = await this.tokenService.issue({ sub: user.id, email: user.email.value });

    return {
      accessToken: token.value,
      tokenType: 'Bearer',
      expiresIn: token.expiresInSeconds,
      user: user.toAuthenticatedUser(),
    };
  }
}
