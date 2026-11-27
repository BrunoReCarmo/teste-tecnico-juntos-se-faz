import type { NotificationType } from '@/enum';

export interface NotificationPayload {
  readonly title: string;
  readonly subtitle?: string;
  readonly durationMs?: number;
}

export interface NotificationItem {
  readonly id: string;
  readonly type: NotificationType;
  readonly title: string;
  readonly subtitle?: string;
}

export interface NotificationService {
  readonly success: (payload: NotificationPayload) => string;
  readonly error: (payload: NotificationPayload) => string;
  readonly warning: (payload: NotificationPayload) => string;
  readonly dismiss: (id: string) => void;
  readonly clear: () => void;
}
