import type { AuthenticatedUser } from '@/entities/user';
import type { TokenType } from '@/enum';

export { ApiError } from '@/api/baseApi';
export type { ApiErrorBody, ApiErrorCode, ApiFieldError } from '@/api/baseApi';
export type { AuthenticatedUser } from '@/entities/user';

/**
 * Payload sent to `POST /auth/login`.
 * Mirrors `server/src/modules/auth/adapters/in/http/login.contract.ts`.
 */
export interface LoginRequest {
  /** User's registered email address. */
  readonly email: string;
  /** Plain-text password (verified via bcrypt on the server). */
  readonly password: string;
}

/** Session payload returned by `POST /auth/login` and `POST /auth/refresh`. */
export interface LoginResponse {
  /** Short-lived JWT sent in the `Authorization` header. */
  readonly accessToken: string;
  /** Authorization scheme (`Bearer`). */
  readonly tokenType: TokenType.BEARER;
  /** Access token lifetime in seconds. */
  readonly expiresIn: number;
  /** Public data of the authenticated user. */
  readonly user: AuthenticatedUser;
}
