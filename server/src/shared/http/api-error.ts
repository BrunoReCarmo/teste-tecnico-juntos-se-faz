import type { ApiErrorCode } from '@/shared/enum';

export interface ApiFieldError {
  readonly field: string;
  readonly message: string;
}

export interface ApiErrorExtras {
  readonly details?: readonly ApiFieldError[];
  readonly availableStock?: number;
}

export interface ApiErrorBody {
  readonly error: {
    readonly code: ApiErrorCode;
    readonly message: string;
    readonly details?: readonly ApiFieldError[];
    readonly availableStock?: number;
  };
}

export function apiError(code: ApiErrorCode, message: string, extras?: ApiErrorExtras): ApiErrorBody {
  return {
    error: {
      code,
      message,
      ...(extras?.details !== undefined ? { details: extras.details } : {}),
      ...(extras?.availableStock !== undefined ? { availableStock: extras.availableStock } : {}),
    },
  };
}
