import type { ReactNode } from 'react';

export interface NotificationProviderProps {
  readonly children: ReactNode;
  readonly defaultDurationMs?: number;
}
