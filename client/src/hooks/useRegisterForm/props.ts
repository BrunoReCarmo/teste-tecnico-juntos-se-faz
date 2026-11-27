import type { ChangeEvent, FormEvent } from 'react';
import type { RegisterFieldErrors } from '@/api/useRegister/mutation/props';
import type { RegisterRequest, RegisterResponse } from '@/api/useRegister/props';

/** Options accepted by the `useRegisterForm` hook. */
export interface UseRegisterFormOptions {
  /** Optional API base URL override. */
  readonly apiBaseUrl?: string;
  /** Callback invoked after a successful registration. */
  readonly onSuccess?: (data: RegisterResponse) => void;
}

/** Form state and event handlers returned by `useRegisterForm`. */
export interface UseRegisterFormResult {
  /** Controlled values for `name`, `email`, and `password`. */
  readonly values: RegisterRequest;
  /** Visible field-level validation errors. */
  readonly errors: RegisterFieldErrors;
  /** Form-level error message (e.g. duplicate email or network error). */
  readonly formError: string | null;
  /** Whether the registration request is currently in flight. */
  readonly isPending: boolean;
  /** Input change handler for registration fields. */
  readonly handleChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Form submit handler with client-side validation. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
