import type { ReactNode } from 'react';

/** Props for `CartProvider`. */
export interface CartProviderProps {
  /** React subtree with access to `useCart`. */
  readonly children: ReactNode;
}
