export enum AuthEndpoint {
  LOGIN = '/auth/login',
  REGISTER = '/auth/register',
  REFRESH = '/auth/refresh',
  LOGOUT = '/auth/logout',
  ME = '/auth/me',
  CHANGE_PASSWORD = '/auth/password',
}

export enum TokenType {
  BEARER = 'Bearer',
}

/** Códigos de erro enviados pelo server. */
export enum ServerErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  EMAIL_ALREADY_IN_USE = 'EMAIL_ALREADY_IN_USE',
  USER_INACTIVE = 'USER_INACTIVE',
  UNAUTHORIZED = 'UNAUTHORIZED',
  INVALID_TOKEN = 'INVALID_TOKEN',
  PRODUCT_NOT_FOUND = 'PRODUCT_NOT_FOUND',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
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

export enum RegisterField {
  NAME = 'name',
  EMAIL = 'email',
  PASSWORD = 'password',
  CONFIRM_PASSWORD = 'confirmPassword',
}

export enum StorageKey {
  ACCESS_TOKEN = 'juntos_se_faz:access_token',
  USER = 'juntos_se_faz:user',
  THEME = 'juntos_se_faz:theme',
  AVATAR_COLOR = 'juntos_se_faz:avatar_color',
}
