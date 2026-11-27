import type { ReactNode } from 'react';

/** Props for `QueryProvider`. */
export interface QueryProviderProps {
  /** React subtree sharing the React Query `QueryClient` instance. */
  readonly children: ReactNode;
}
