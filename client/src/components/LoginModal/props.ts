import type { LoginResponse } from '@/api/useLogin';

/** Props for the `LoginModal` authentication dialog. */
export interface LoginModalProps {
  /** Controls whether the modal is visible. */
  readonly isOpen: boolean;
  /** Callback invoked when the modal is dismissed (close button, backdrop, or Escape). */
  readonly onClose: () => void;
  /** Callback invoked after a successful login. */
  readonly onSuccess?: (data: LoginResponse) => void;
  /** Optional API base URL override (useful in tests). */
  readonly apiBaseUrl?: string;
}
