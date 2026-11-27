import type { AxiosInstance } from 'axios';
import type { ClientErrorCode, ServerErrorCode } from '@/enum';

export type ApiErrorCode = ServerErrorCode | ClientErrorCode;

export interface ApiFieldError {
  readonly field: string;
  readonly message: string;
}

export interface ApiErrorBody {
  readonly error: {
    readonly code: ServerErrorCode;
    readonly message: string;
    readonly details?: readonly ApiFieldError[];
  };
}

export class ApiError extends Error {
  readonly name = 'ApiError';

  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly status: number | null = null,
    readonly details: readonly ApiFieldError[] = [],
  ) {
    super(message);
  }
}

export interface BaseApiRequestOptions {
  readonly baseUrl?: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly signal?: AbortSignal;
  readonly client?: AxiosInstance;
}

export interface BaseApiCallOptions<TResponse> extends BaseApiRequestOptions {
  readonly validate: (data: unknown) => data is TResponse;
}
