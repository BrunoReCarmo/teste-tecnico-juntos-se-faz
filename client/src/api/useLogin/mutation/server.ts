import { baseApi, isRecord, type BaseApiRequestOptions } from '@/api/baseApi';
import { AuthEndpoint, TokenType } from '@/enum';
import type { LoginRequest, LoginResponse } from '../props';

export type LoginServerOptions = BaseApiRequestOptions;

export function isLoginResponse(value: unknown): value is LoginResponse {
  return (
    isRecord(value) &&
    typeof value.accessToken === 'string' &&
    value.tokenType === TokenType.BEARER &&
    typeof value.expiresIn === 'number' &&
    isRecord(value.user) &&
    typeof value.user.id === 'string' &&
    typeof value.user.name === 'string' &&
    typeof value.user.email === 'string'
  );
}

/** Camada HTTP do login: delega chamada e tratamento de erro para `baseApi`. */
export function postLogin(payload: LoginRequest, options: LoginServerOptions = {}): Promise<LoginResponse> {
  return baseApi.post<LoginResponse, LoginRequest>(AuthEndpoint.LOGIN, payload, {
    ...options,
    validate: isLoginResponse,
  });
}
