import { ApiErrorCode } from '@/shared/enum';
import { MessageKey, t } from '@/shared/i18n';

export abstract class DomainError extends Error {
  abstract readonly code: ApiErrorCode;

  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidEmailError extends DomainError {
  readonly code = ApiErrorCode.INVALID_EMAIL;

  constructor() {
    super(t(MessageKey.AUTH_EMAIL_INVALID));
  }
}

export class InvalidUserError extends DomainError {
  readonly code = ApiErrorCode.INVALID_USER;

  constructor(reason: string) {
    super(t(MessageKey.AUTH_INVALID_USER, { reason }));
  }
}

/**
 * Lançado tanto para "usuário inexistente" quanto para "senha incorreta",
 * evitando enumeração de usuários.
 */
export class InvalidCredentialsError extends DomainError {
  readonly code = ApiErrorCode.INVALID_CREDENTIALS;

  constructor(message = t(MessageKey.AUTH_INVALID_CREDENTIALS)) {
    super(message);
  }
}

export class EmailAlreadyInUseError extends DomainError {
  readonly code = ApiErrorCode.EMAIL_ALREADY_IN_USE;

  constructor() {
    super(t(MessageKey.AUTH_EMAIL_ALREADY_IN_USE));
  }
}

export class UserInactiveError extends DomainError {
  readonly code = ApiErrorCode.USER_INACTIVE;

  constructor() {
    super(t(MessageKey.AUTH_USER_INACTIVE));
  }
}

export class InvalidTokenError extends DomainError {
  readonly code = ApiErrorCode.INVALID_TOKEN;

  constructor(message = t(MessageKey.AUTH_TOKEN_INVALID)) {
    super(message);
  }
}
