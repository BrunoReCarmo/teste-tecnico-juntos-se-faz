import type { NotificationItem } from '@/hooks/useNotificationService/props';

/** Props for an individual `Toast` notification item. */
export interface ToastProps {
  /** Notification data rendered by the toast. */
  readonly item: NotificationItem;
  /** Callback invoked when the dismiss button is clicked. */
  readonly onDismiss: (id: string) => void;
}

/** Props for the `ToastContainer` notification stack. */
export interface ToastContainerProps {
  /** Active list of notifications rendered in the stack. */
  readonly items: readonly NotificationItem[];
  /** Callback forwarded to each toast for dismissal. */
  readonly onDismiss: (id: string) => void;
}
