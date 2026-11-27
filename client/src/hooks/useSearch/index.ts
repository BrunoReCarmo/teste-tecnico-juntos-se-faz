'use client';

import { useContext } from 'react';
import { SearchContext } from '@/providers/SearchProvider';
import type { SearchContextValue } from './props';

export type { SearchContextValue } from './props';

/** Hook to control the global `Ctrl+K` / `⌘K` spotlight search overlay. */
export function useSearch(): SearchContextValue {
  const context = useContext(SearchContext);
  if (context === null) {
    throw new Error('useSearch deve ser utilizado dentro de SearchProvider.');
  }
  return context;
}
