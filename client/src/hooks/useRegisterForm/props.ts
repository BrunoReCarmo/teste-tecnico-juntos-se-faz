import type { ChangeEvent, FormEvent } from 'react';
import type { RegisterResponse } from '@/api/useRegister/props';
import type { RegisterFormErrors, RegisterFormValues } from '@/utils/validateRegister';

/** Options accepted by the `useRegisterForm` hook. */
export interface UseRegisterFormOptions {
  /** Optional API base URL override. */
  readonly apiBaseUrl?: string;
  /** Callback invoked after a successful registration. */
  readonly onSuccess?: (data: RegisterResponse) => void;
}

/** Form state and event handlers returned by `useRegisterForm`. */
export interface UseRegisterFormResult {
  /** Controlled values for `name`, `email`, `password`, and `confirmPassword`. */
  readonly values: RegisterFormValues;
  /** Visible field-level validation errors. */
  readonly errors: RegisterFormErrors;
  /** Form-level error message (e.g. duplicate email or network error). */
  readonly formError: string | null;
  /** Whether the registration request is currently in flight. */
  readonly isPending: boolean;
  /** Input change handler for registration fields. */
  readonly handleChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Form submit handler with client-side validation. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
