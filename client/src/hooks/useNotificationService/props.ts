import type { NotificationType } from '@/enum';

/** Payload accepted by `success`, `error`, and `warning` on `NotificationService`. */
export interface NotificationPayload {
  /** Primary heading displayed in the toast. */
  readonly title: string;
  /** Optional secondary message displayed below the title. */
  readonly subtitle?: string;
  /** Auto-dismiss duration in milliseconds (`0` keeps the toast pinned). */
  readonly durationMs?: number;
}

/** Active notification item rendered in the toast stack. */
export interface NotificationItem {
  /** Unique notification identifier. */
  readonly id: string;
  /** Visual and semantic variant (`success`, `error`, or `warning`). */
  readonly type: NotificationType;
  /** Heading displayed in the toast. */
  readonly title: string;
  /** Optional subtitle displayed in the toast. */
  readonly subtitle?: string;
}

/** Service contract exposed by `useNotificationService`. */
export interface NotificationService {
  /** Triggers a success toast and returns its generated ID. */
  readonly success: (payload: NotificationPayload) => string;
  /** Triggers an error toast and returns its generated ID. */
  readonly error: (payload: NotificationPayload) => string;
  /** Triggers a warning toast and returns its generated ID. */
  readonly warning: (payload: NotificationPayload) => string;
  /** Manually dismisses a toast by its ID. */
  readonly dismiss: (id: string) => void;
  /** Clears all active notifications. */
  readonly clear: () => void;
}
