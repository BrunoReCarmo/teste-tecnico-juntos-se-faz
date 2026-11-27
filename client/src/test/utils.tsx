import { QueryClientProvider } from '@tanstack/react-query';
import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import { createHttpClient, httpClient, type ApiErrorBody } from '@/api/baseApi';
import type { LoginRequest, LoginResponse } from '@/api/useLogin/types';
import { ContentType, HttpStatus, ServerErrorCode, TokenType } from '@/enum';
import I18nProvider from '@/providers/I18nProvider';
import NotificationProvider from '@/providers/NotificationProvider';
import { createQueryClient } from '@/providers/QueryProvider';

export const VALID_CREDENTIALS: LoginRequest = { email: 'maria@example.com', password: 'Senha@123' };

export const LOGIN_SUCCESS: LoginResponse = {
  accessToken: 'jwt-token',
  tokenType: TokenType.BEARER,
  expiresIn: 3600,
  user: { id: 'user-1', name: 'Maria Silva', email: 'maria@example.com' },
};

const INVALID_CREDENTIALS: ApiErrorBody = {
  error: { code: ServerErrorCode.INVALID_CREDENTIALS, message: 'E-mail ou senha inválidos.' },
};

export function createAxiosResponse<TData>(
  config: InternalAxiosRequestConfig,
  status: number,
  data: TData,
): AxiosResponse<TData> {
  return {
    data,
    status,
    statusText: String(status),
    headers: { 'content-type': ContentType.JSON },
    config,
  };
}

export function createAxiosHttpError<TData>(
  config: InternalAxiosRequestConfig,
  status: number,
  data: TData,
): AxiosError<TData> {
  return new AxiosError<TData>(
    `Request failed with status code ${status}`,
    AxiosError.ERR_BAD_REQUEST,
    config,
    undefined,
    createAxiosResponse(config, status, data),
  );
}

export function createAxiosNetworkError(config: InternalAxiosRequestConfig): AxiosError {
  return new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);
}

function isLoginRequest(value: unknown): value is LoginRequest {
  return (
    typeof value === 'object' &&
    value !== null &&
    'email' in value &&
    'password' in value &&
    typeof value.email === 'string' &&
    typeof value.password === 'string'
  );
}

function parseBody(data: unknown): unknown {
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as unknown;
    } catch {
      return null;
    }
  }
  return data;
}

/**
 * Adapter Axios fake que reproduz o contrato do `POST /auth/login` do server Express
 * (200 / 400 / 401), permitindo testar o fluxo client <-> server sem rede nem banco.
 */
export function createFakeLoginAdapter() {
  return vi.fn<AxiosAdapter>(async (config) => {
    const raw = parseBody(config.data);

    if (!isLoginRequest(raw) || raw.email.length === 0 || raw.password.length === 0) {
      const body: ApiErrorBody = {
        error: {
          code: ServerErrorCode.VALIDATION_ERROR,
          message: 'Dados de login inválidos.',
          details: [{ field: 'email', message: 'E-mail inválido.' }],
        },
      };
      throw createAxiosHttpError(config, HttpStatus.BAD_REQUEST, body);
    }

    const matches = raw.email === VALID_CREDENTIALS.email && raw.password === VALID_CREDENTIALS.password;
    if (matches) {
      return createAxiosResponse(config, HttpStatus.OK, LOGIN_SUCCESS);
    }

    throw createAxiosHttpError(config, HttpStatus.UNAUTHORIZED, INVALID_CREDENTIALS);
  });
}

export function createFakeHttpClient(adapter: AxiosAdapter = createFakeLoginAdapter()) {
  return createHttpClient({ adapter, headers: new AxiosHeaders({ 'Content-Type': ContentType.JSON }) });
}

export function installFakeLoginServer() {
  const adapter = createFakeLoginAdapter();
  httpClient.defaults.adapter = adapter;
  return adapter;
}

export function createWrapper() {
  const queryClient = createQueryClient();
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <I18nProvider>
        <NotificationProvider>
          <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        </NotificationProvider>
      </I18nProvider>
    );
  }
  return { queryClient, Wrapper };
}
