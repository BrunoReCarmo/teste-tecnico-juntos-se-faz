import type { ReactNode } from 'react';

/** Props for `ThemeProvider`. */
export interface ThemeProviderProps {
  /** React subtree with access to `useTheme`. */
  readonly children: ReactNode;
}
