/** Comando de entrada do caso de uso de login. */
export interface LoginCommand {
  readonly email: string;
  readonly password: string;
}

/** Comando de entrada do caso de uso de cadastro. */
export interface RegisterCommand {
  readonly name: string;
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

/** Dados públicos devolvidos no corpo HTTP ao autenticar ou renovar sessão. */
export interface SessionResponse {
  readonly accessToken: string;
  readonly tokenType: TokenType;
  readonly expiresIn: number;
  readonly user: AuthenticatedUser;
}

/** Resultado interno dos casos de uso de login e refresh (inclui o refresh token para cookie HttpOnly). */
export interface LoginResult extends SessionResponse {
  readonly refreshToken: AccessToken;
}

/** Claims mínimas emitidas nos tokens. */
export interface TokenClaims {
  readonly sub: string;
  readonly email: string;
}

export interface AccessToken {
  readonly value: string;
  readonly expiresInSeconds: number;
}

/** Registro persistido de um refresh token (sempre armazenado como hash SHA-256). */
export interface RefreshTokenRecord {
  readonly tokenHash: string;
  readonly userId: string;
  readonly expiresAt: Date;
  readonly revokedAt: Date | null;
}
