import type { LoginResponse } from '@/api/useLogin';

export interface LoginModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSuccess?: (data: LoginResponse) => void;
  readonly apiBaseUrl?: string;
}
