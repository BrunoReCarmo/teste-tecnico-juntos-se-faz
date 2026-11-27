import type { UseMutationResult } from '@tanstack/react-query';
import type { ApiError } from '@/api/baseApi';
import type { RegisterRequest, RegisterResponse } from '../props';

/** Options accepted by the `useRegister` mutation hook. */
export interface UseRegisterOptions {
  /** Optional API base URL override. */
  readonly baseUrl?: string;
  /** Callback invoked after a successful registration. */
  readonly onSuccess?: (data: RegisterResponse) => void;
  /** Callback invoked when registration fails. */
  readonly onError?: (error: ApiError) => void;
}

/** Map of validation error messages keyed by registration form field. */
export type RegisterFieldErrors = Partial<Record<keyof RegisterRequest, string>>;

/** Return value of `useRegister`: React Query mutation state plus derived `fieldErrors`. */
export type UseRegisterResult = UseMutationResult<RegisterResponse, ApiError, RegisterRequest> & {
  /** Field-level validation errors returned by the server. */
  readonly fieldErrors: RegisterFieldErrors;
};
