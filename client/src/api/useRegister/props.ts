import type { LoginResponse } from '@/api/useLogin/props';

export type { LoginResponse as RegisterResponse } from '@/api/useLogin/props';

/** Payload sent to `POST /auth/register`. */
export interface RegisterRequest {
  /** User's full display name. */
  readonly name: string;
  /** Email address for the new account. */
  readonly email: string;
  /** Plain-text password (hashed with bcrypt on the server). */
  readonly password: string;
}

/** Alias representing the session returned immediately after registration. */
export type RegisterSession = LoginResponse;
