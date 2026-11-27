'use client';

import { useContext } from 'react';
import { NotificationContext } from '@/providers/NotificationProvider';
import type { NotificationService } from './types';

export type { NotificationItem, NotificationPayload, NotificationService } from './types';

export function useNotificationService(): NotificationService {
  const service = useContext(NotificationContext);
  if (service === null) {
    throw new Error('useNotificationService deve ser utilizado dentro de NotificationProvider.');
  }
  return service;
}
