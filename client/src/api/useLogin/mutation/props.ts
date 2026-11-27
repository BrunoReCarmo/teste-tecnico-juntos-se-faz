import type { UseMutationResult } from '@tanstack/react-query';
import type { ApiError } from '@/api/baseApi';
import type { LoginRequest, LoginResponse } from '../props';

/** Options accepted by the `useLogin` mutation hook. */
export interface UseLoginOptions {
  /** API base URL (defaults to `NEXT_PUBLIC_API_URL` or `http://localhost:3333`). */
  readonly baseUrl?: string;
  /** Callback invoked after a successful login. */
  readonly onSuccess?: (data: LoginResponse) => void;
  /** Callback invoked when authentication fails. */
  readonly onError?: (error: ApiError) => void;
}

/** Map of validation error messages keyed by login form field. */
export type LoginFieldErrors = Partial<Record<keyof LoginRequest, string>>;

/** Base React Query `useMutation` result type for login. */
export type LoginMutationResult = UseMutationResult<LoginResponse, ApiError, LoginRequest>;

/** Return value of `useLogin`: React Query mutation state plus derived `fieldErrors`. */
export type UseLoginResult = LoginMutationResult & {
  /** Field-level validation errors returned by the server. */
  readonly fieldErrors: LoginFieldErrors;
};
