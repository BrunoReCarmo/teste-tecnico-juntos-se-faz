'use client';

import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ToastContainer from '@/components/Toast';
import { NotificationType } from '@/enum';
import type {
  NotificationItem,
  NotificationPayload,
  NotificationService,
} from '@/hooks/useNotificationService/types';
import type { NotificationProviderProps } from './props';

export const DEFAULT_NOTIFICATION_DURATION_MS = 5000;

export const NotificationContext = createContext<NotificationService | null>(null);

export default function NotificationProvider({
  children,
  defaultDurationMs = DEFAULT_NOTIFICATION_DURATION_MS,
}: NotificationProviderProps) {
  const [items, setItems] = useState<readonly NotificationItem[]>([]);
  const sequenceRef = useRef(0);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current.clear();
    setItems([]);
  }, []);

  const notify = useCallback(
    (type: NotificationType, payload: NotificationPayload): string => {
      sequenceRef.current += 1;
      const id = `notification-${sequenceRef.current}`;
      const durationMs = payload.durationMs ?? defaultDurationMs;

      const nextItem: NotificationItem = {
        id,
        type,
        title: payload.title,
        ...(payload.subtitle !== undefined ? { subtitle: payload.subtitle } : {}),
      };

      setItems((current) => [...current, nextItem]);

      if (durationMs > 0) {
        const timer = setTimeout(() => {
          dismiss(id);
        }, durationMs);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [defaultDurationMs, dismiss],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const service = useMemo<NotificationService>(
    () => ({
      success: (payload) => notify(NotificationType.SUCCESS, payload),
      error: (payload) => notify(NotificationType.ERROR, payload),
      warning: (payload) => notify(NotificationType.WARNING, payload),
      dismiss,
      clear,
    }),
    [notify, dismiss, clear],
  );

  return (
    <NotificationContext.Provider value={service}>
      {children}
      <ToastContainer items={items} onDismiss={dismiss} />
    </NotificationContext.Provider>
  );
}
