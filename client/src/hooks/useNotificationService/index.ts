'use client';

import { useContext } from 'react';
import { NotificationContext } from '@/providers/NotificationProvider';
import type { NotificationService } from './props';

export type { NotificationItem, NotificationPayload, NotificationService } from './props';

/** Hook para disparar notificações toast (`success`, `error`, `warning`). */
export function useNotificationService(): NotificationService {
  const service = useContext(NotificationContext);
  if (service === null) {
    throw new Error('useNotificationService deve ser utilizado dentro de NotificationProvider.');
  }
  return service;
}
