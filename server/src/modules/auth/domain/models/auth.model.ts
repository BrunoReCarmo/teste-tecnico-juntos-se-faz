/** Comando de entrada do caso de uso de login. */
export interface LoginCommand {
  readonly email: string;
  readonly password: string;
}

/** Representação pública (sem dados sensíveis) de um usuário autenticado. */
export interface AuthenticatedUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
}

export type TokenType = 'Bearer';

/** Resultado do caso de uso de login. */
export interface LoginResult {
  readonly accessToken: string;
  readonly tokenType: TokenType;
  readonly expiresIn: number;
  readonly user: AuthenticatedUser;
}

/** Claims mínimas emitidas no token de acesso. */
export interface TokenClaims {
  readonly sub: string;
  readonly email: string;
}

export interface AccessToken {
  readonly value: string;
  readonly expiresInSeconds: number;
}
