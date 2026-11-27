'use client';

import { createContext, useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { StorageKey, ThemeMode } from '@/enum';
import type { ThemeContextValue } from '@/hooks/useTheme/props';
import type { ThemeProviderProps } from './props';

export const ThemeContext = createContext<ThemeContextValue | null>(null);

const listeners = new Set<() => void>();
let cachedTheme: ThemeMode | null = null;

function readTheme(): ThemeMode {
  if (cachedTheme !== null) {
    return cachedTheme;
  }
  if (typeof window === 'undefined') {
    return ThemeMode.DARK;
  }
  try {
    const stored = window.localStorage.getItem(StorageKey.THEME);
    cachedTheme = stored === ThemeMode.LIGHT ? ThemeMode.LIGHT : ThemeMode.DARK;
  } catch {
    cachedTheme = ThemeMode.DARK;
  }
  return cachedTheme;
}

function writeTheme(next: ThemeMode): void {
  cachedTheme = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(StorageKey.THEME, next);
    } catch {
      // Ignora falhas de storage.
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getServerTheme = (): ThemeMode => ThemeMode.DARK;

export default function ThemeProvider({ children }: ThemeProviderProps) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, getServerTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    writeTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    writeTheme(readTheme() === ThemeMode.DARK ? ThemeMode.LIGHT : ThemeMode.DARK);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark: theme === ThemeMode.DARK,
      toggleTheme,
      setTheme,
    }),
    [theme, toggleTheme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
