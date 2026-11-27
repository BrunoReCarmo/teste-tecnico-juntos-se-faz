import type { NotificationItem } from '@/hooks/useNotificationService/types';

export interface ToastProps {
  readonly item: NotificationItem;
  readonly onDismiss: (id: string) => void;
}

export interface ToastContainerProps {
  readonly items: readonly NotificationItem[];
  readonly onDismiss: (id: string) => void;
}
