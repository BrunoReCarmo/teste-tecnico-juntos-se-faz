import type { ChangeEvent, FormEvent } from 'react';
import type { LoginFieldErrors } from '@/api/useLogin/mutation/props';
import type { AuthenticatedUser, LoginRequest, LoginResponse } from '@/api/useLogin/props';

/** Options accepted by the `useLoginForm` hook. */
export interface UseLoginFormOptions {
  /** API base URL (defaults to `NEXT_PUBLIC_API_URL` or `http://localhost:3333`). */
  readonly apiBaseUrl?: string;
  /** Callback invoked after a successful login. */
  readonly onSuccess?: (data: LoginResponse) => void;
}

/** Form state and event handlers returned by `useLoginForm`. */
export interface UseLoginFormResult {
  /** Controlled values for `email` and `password`. */
  readonly values: LoginRequest;
  /** Visible field-level errors (client validation after first submit + server errors). */
  readonly errors: LoginFieldErrors;
  /** Form-level error message (e.g. invalid credentials or network failure). */
  readonly formError: string | null;
  /** Whether the login request is currently in flight. */
  readonly isPending: boolean;
  /** Whether the login succeeded. */
  readonly isSuccess: boolean;
  /** Authenticated user returned by the server, or `null`. */
  readonly user: AuthenticatedUser | null;
  /** Input change handler for form fields. */
  readonly handleChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Form submit handler with client-side validation. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
