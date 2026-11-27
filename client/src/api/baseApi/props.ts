import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import type { ClientErrorCode, ServerErrorCode } from '@/enum';

/** Union of all possible error codes across HTTP calls (server + client). */
export type ApiErrorCode = ServerErrorCode | ClientErrorCode;

/** Validation error associated with a specific form or payload field. */
export interface ApiFieldError {
  /** Field name that failed validation (e.g. `email`, `password`). */
  readonly field: string;
  /** Human-readable description of the validation failure. */
  readonly message: string;
}

/** Standardized error envelope returned by the Express server. */
export interface ApiErrorBody {
  /** Root error object containing code, message, and optional field details. */
  readonly error: {
    /** Semantic error code returned by the server. */
    readonly code: ServerErrorCode;
    /** Display-ready error message. */
    readonly message: string;
    /** Optional list of field-level validation errors. */
    readonly details?: readonly ApiFieldError[];
  };
}

/** Typed error thrown by `baseApi` on HTTP, contract validation, or network failures. */
export class ApiError extends Error {
  readonly name = 'ApiError';

  /**
   * @param code Semantic error code (`ServerErrorCode` or `ClientErrorCode`).
   * @param message Human-readable error message.
   * @param status HTTP status code returned by the server, or `null` on network errors.
   * @param details Optional list of field-level validation errors.
   */
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly status: number | null = null,
    readonly details: readonly ApiFieldError[] = [],
  ) {
    super(message);
  }
}

/** Shared base options accepted by all HTTP calls in the application. */
export interface BaseApiRequestOptions {
  /** Overrides the default base URL configured on the HTTP client. */
  readonly baseUrl?: string;
  /** Additional HTTP headers merged into the request. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Optional `AbortSignal` to cancel the in-flight request. */
  readonly signal?: AbortSignal;
  /** Custom Axios instance (useful in tests or external services). */
  readonly client?: AxiosInstance;
}

/** Full options for a `baseApi` request, including a runtime contract validator. */
export interface BaseApiCallOptions<TResponse> extends BaseApiRequestOptions {
  /** Runtime type guard verifying that the response payload conforms to `TResponse`. */
  readonly validate: (data: unknown) => data is TResponse;
}

/** Standardized pagination metadata returned by paginated list endpoints. */
export interface PaginationMeta {
  /** Current 1-based page number. */
  readonly page: number;
  /** Maximum number of items returned per page. */
  readonly limit: number;
  /** Total number of matching items across all pages. */
  readonly total: number;
  /** Total number of available pages. */
  readonly totalPages: number;
  /** Whether a next page exists. */
  readonly hasNext: boolean;
  /** Whether a previous page exists. */
  readonly hasPrev: boolean;
}

/** Internal Axios request config extended with a single-retry flag for token refresh. */
export interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  /** Indicates whether the request has already been retried after a token refresh attempt. */
  _retry?: boolean;
}
