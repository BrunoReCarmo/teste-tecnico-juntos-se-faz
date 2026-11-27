import type { ReactNode } from 'react';

/** Props for `NotificationProvider`. */
export interface NotificationProviderProps {
  /** React subtree with access to `useNotificationService`. */
  readonly children: ReactNode;
  /** Default auto-dismiss duration in milliseconds (defaults to `5000`). */
  readonly defaultDurationMs?: number;
}
