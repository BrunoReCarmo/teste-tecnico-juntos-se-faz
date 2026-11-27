import type { TokenType } from '@/enum';

export { ApiError } from '@/api/baseApi';
export type { ApiErrorBody, ApiErrorCode, ApiFieldError } from '@/api/baseApi';

/**
 * Contrato HTTP do login — espelha `server/src/modules/auth/adapters/in/http/login.contract.ts`
 * e `server/src/modules/auth/domain/models/auth.model.ts`.
 */
export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface AuthenticatedUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
}

export interface LoginResponse {
  readonly accessToken: string;
  readonly tokenType: TokenType.BEARER;
  readonly expiresIn: number;
  readonly user: AuthenticatedUser;
}
