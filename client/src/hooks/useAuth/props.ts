import type { AuthenticatedUser, LoginResponse } from '@/api/useLogin/props';
import type { AvatarColor } from '@/enum';

/** Context value exposed by `useAuth`. */
export interface AuthContextValue {
  /** Currently authenticated user, or `null` when signed out. */
  readonly user: AuthenticatedUser | null;
  /** Selected background color for the user's initial avatar. */
  readonly avatarColor: AvatarColor;
  /** Updates and persists the user's avatar background color. */
  readonly setAvatarColor: (color: AvatarColor) => void;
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
