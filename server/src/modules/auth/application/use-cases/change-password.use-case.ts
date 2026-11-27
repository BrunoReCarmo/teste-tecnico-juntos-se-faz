import { InvalidCredentialsError, UserInactiveError } from '@/modules/auth/domain/errors/auth.errors';
import type { PasswordHasher } from '@/modules/auth/domain/ports/password-hasher.port';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';
import { MessageKey, t } from '@/shared/i18n';

export interface ChangePasswordInput {
  readonly userId: string;
  readonly currentPassword: string;
  readonly newPassword: string;
}

/**
 * Updates the authenticated user's password after verifying the current password hash.
 */
export class ChangePasswordUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: ChangePasswordInput): Promise<void> {
    const user = await this.users.findById(input.userId);
    if (user === null) {
      throw new InvalidCredentialsError(t(MessageKey.AUTH_INVALID_SESSION));
    }

    if (!user.canAuthenticate()) {
      throw new UserInactiveError();
    }

    const matches = await this.passwordHasher.compare(input.currentPassword, user.passwordHash);
    if (!matches) {
      throw new InvalidCredentialsError(t(MessageKey.AUTH_CURRENT_PASSWORD_INVALID));
    }

    const nextHash = await this.passwordHasher.hash(input.newPassword);
    await this.users.updatePassword(user.id, nextHash);
  }
}
