import type { AxiosRequestConfig, Method } from 'axios';
import { createHttpClient, DEFAULT_API_URL, httpClient } from './client';
import {
  createUnexpectedResponseError,
  isApiErrorBody,
  isFieldError,
  isRecord,
  normalizeApiError,
} from './error';
import type { BaseApiCallOptions, BaseApiRequestOptions } from './props';

export { createHttpClient, DEFAULT_API_URL, httpClient };
export {
  clearAccessToken,
  getAccessToken,
  getStoredAvatarColor,
  getStoredUser,
  setAccessToken,
  setStoredAvatarColor,
  setStoredUser,
  subscribeSessionCleared,
} from './tokenStorage';
export { createUnexpectedResponseError, isApiErrorBody, isFieldError, isRecord, normalizeApiError };
export { ApiError } from './props';
export type {
  ApiErrorBody,
  ApiErrorCode,
  ApiFieldError,
  BaseApiCallOptions,
  BaseApiRequestOptions,
  PaginationMeta,
} from './props';

function buildRequestConfig(
  method: Method,
  url: string,
  options: BaseApiRequestOptions,
  data?: unknown,
): AxiosRequestConfig {
  const { baseUrl, headers, signal } = options;
  return {
    method,
    url,
    ...(data !== undefined ? { data } : {}),
    ...(baseUrl !== undefined ? { baseURL: baseUrl } : {}),
    ...(headers !== undefined ? { headers: { ...headers } } : {}),
    signal,
  };
}

async function request<TResponse>(
  method: Method,
  url: string,
  options: BaseApiCallOptions<TResponse>,
  data?: unknown,
): Promise<TResponse> {
  const client = options.client ?? httpClient;

  try {
    const response = await client.request<unknown>(buildRequestConfig(method, url, options, data));

    if (options.validate(response.data)) {
      return response.data;
    }

    throw createUnexpectedResponseError(response.status);
  } catch (error: unknown) {
    throw normalizeApiError(error);
  }
}

export const baseApi = {
  get<TResponse>(url: string, options: BaseApiCallOptions<TResponse>): Promise<TResponse> {
    return request('GET', url, options);
  },

  post<TResponse, TPayload = unknown>(
    url: string,
    payload: TPayload,
    options: BaseApiCallOptions<TResponse>,
  ): Promise<TResponse> {
    return request('POST', url, options, payload);
  },

  put<TResponse, TPayload = unknown>(
    url: string,
    payload: TPayload,
    options: BaseApiCallOptions<TResponse>,
  ): Promise<TResponse> {
    return request('PUT', url, options, payload);
  },

  patch<TResponse, TPayload = unknown>(
    url: string,
    payload: TPayload,
    options: BaseApiCallOptions<TResponse>,
  ): Promise<TResponse> {
    return request('PATCH', url, options, payload);
  },

  delete<TResponse>(url: string, options: BaseApiCallOptions<TResponse>): Promise<TResponse> {
    return request('DELETE', url, options);
  },
} as const;
