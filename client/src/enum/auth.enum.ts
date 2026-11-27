export enum AuthEndpoint {
  LOGIN = '/auth/login',
}

export enum TokenType {
  BEARER = 'Bearer',
}

/** Códigos de erro enviados pelo server. */
export enum ServerErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  USER_INACTIVE = 'USER_INACTIVE',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

/** Códigos de erro gerados apenas no client. */
export enum ClientErrorCode {
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNEXPECTED_RESPONSE = 'UNEXPECTED_RESPONSE',
}

export enum LoginField {
  EMAIL = 'email',
  PASSWORD = 'password',
}
