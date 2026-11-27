import type { ReactNode } from 'react';

/** Props for `SearchProvider`. */
export interface SearchProviderProps {
  /** React subtree with access to `useSearch` and global `Ctrl+K` / `⌘K` shortcut. */
  readonly children: ReactNode;
}
