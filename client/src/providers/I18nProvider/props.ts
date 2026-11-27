import type { ReactNode } from 'react';

/** Props for `I18nProvider`. */
export interface I18nProviderProps {
  /** React subtree with access to translations via `useTranslation`. */
  readonly children: ReactNode;
}
