import type { ReactNode } from 'react';

/** Props for `AuthProvider`. */
export interface AuthProviderProps {
  /** React subtree with access to `useAuth`. */
  readonly children: ReactNode;
}
