import type { ChangeEvent, FormEvent } from 'react';
import type { LoginFieldErrors } from '@/api/useLogin/mutation/types';
import type { AuthenticatedUser, LoginRequest, LoginResponse } from '@/api/useLogin/types';

export interface UseLoginFormOptions {
  /** URL base da API (padrão: NEXT_PUBLIC_API_URL ou http://localhost:3333). */
  readonly apiBaseUrl?: string;
  readonly onSuccess?: (data: LoginResponse) => void;
}

export interface UseLoginFormResult {
  readonly values: LoginRequest;
  /** Erros visíveis por campo (client após o 1º submit + server). */
  readonly errors: LoginFieldErrors;
  /** Erro geral (ex.: credenciais inválidas, falha de rede). */
  readonly formError: string | null;
  readonly isPending: boolean;
  readonly isSuccess: boolean;
  readonly user: AuthenticatedUser | null;
  readonly handleChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
