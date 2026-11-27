import type { UseMutationResult } from '@tanstack/react-query';
import type { ApiError } from '@/api/baseApi';
import type { LoginRequest, LoginResponse } from '../types';

/** Opções aceitas pelo hook `useLogin`. */
export interface UseLoginOptions {
  /** URL base da API (padrão: NEXT_PUBLIC_API_URL ou http://localhost:3333). */
  readonly baseUrl?: string;
  readonly onSuccess?: (data: LoginResponse) => void;
  readonly onError?: (error: ApiError) => void;
}

/** Erros de validação por campo do formulário de login. */
export type LoginFieldErrors = Partial<Record<keyof LoginRequest, string>>;

export type LoginMutationResult = UseMutationResult<LoginResponse, ApiError, LoginRequest>;

/** Retorno do hook `useLogin`: resultado da mutation + erros por campo vindos do server. */
export type UseLoginResult = LoginMutationResult & {
  readonly fieldErrors: LoginFieldErrors;
};
