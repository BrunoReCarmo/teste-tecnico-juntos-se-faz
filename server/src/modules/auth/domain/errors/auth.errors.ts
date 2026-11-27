export abstract class DomainError extends Error {
  abstract readonly code: string;

  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidEmailError extends DomainError {
  readonly code = 'INVALID_EMAIL';

  constructor() {
    super('E-mail inválido.');
  }
}

export class InvalidUserError extends DomainError {
  readonly code = 'INVALID_USER';

  constructor(reason: string) {
    super(`Usuário inválido: ${reason}`);
  }
}

/**
 * Lançado tanto para "usuário inexistente" quanto para "senha incorreta",
 * evitando enumeração de usuários.
 */
export class InvalidCredentialsError extends DomainError {
  readonly code = 'INVALID_CREDENTIALS';

  constructor() {
    super('E-mail ou senha inválidos.');
  }
}

export class UserInactiveError extends DomainError {
  readonly code = 'USER_INACTIVE';

  constructor() {
    super('Usuário inativo. Entre em contato com o suporte.');
  }
}

export class InvalidTokenError extends DomainError {
  readonly code = 'INVALID_TOKEN';

  constructor(message = 'Token inválido ou expirado.') {
    super(message);
  }
}
