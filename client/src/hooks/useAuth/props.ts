import type { AuthenticatedUser, LoginResponse } from '@/api/useLogin/props';

/** Context value exposed by `useAuth`. */
export interface AuthContextValue {
  /** Currently authenticated user, or `null` when signed out. */
  readonly user: AuthenticatedUser | null;
  /** Whether a user is currently authenticated. */
  readonly isAuthenticated: boolean;
  /** Whether the global login modal is currently open. */
  readonly isLoginModalOpen: boolean;
  /** Opens the global login modal. */
  readonly openLoginModal: () => void;
  /** Closes the global login modal. */
  readonly closeLoginModal: () => void;
  /** Persists the access token and user after a successful login. */
  readonly setSession: (session: LoginResponse) => void;
  /** Revokes the server-side refresh token and clears the local session. */
  readonly logout: () => Promise<void>;
}
