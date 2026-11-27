import type { AuthenticatedUser, LoginResponse } from '@/api/useLogin/types';

export interface AuthContextValue {
  readonly user: AuthenticatedUser | null;
  readonly isAuthenticated: boolean;
  readonly isLoginModalOpen: boolean;
  readonly openLoginModal: () => void;
  readonly closeLoginModal: () => void;
  readonly setSession: (session: LoginResponse) => void;
  readonly logout: () => Promise<void>;
}
