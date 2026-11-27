'use client';

import { useContext } from 'react';
import { ThemeContext } from '@/providers/ThemeProvider';
import type { ThemeContextValue } from './props';

export type { ThemeContextValue } from './props';

/** Hook para consultar e alternar o tema (dark/light mode) da aplicação. */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useTheme deve ser utilizado dentro de ThemeProvider.');
  }
  return context;
}
