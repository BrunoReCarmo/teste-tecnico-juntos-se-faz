import type { ThemeMode } from '@/enum';

/** Context value exposed by `useTheme`. */
export interface ThemeContextValue {
  /** Active theme mode (`dark` or `light`). */
  readonly theme: ThemeMode;
  /** Convenience flag indicating whether dark mode is active. */
  readonly isDark: boolean;
  /** Toggles between dark and light mode. */
  readonly toggleTheme: () => void;
  /** Explicitly sets the active theme mode. */
  readonly setTheme: (theme: ThemeMode) => void;
}
