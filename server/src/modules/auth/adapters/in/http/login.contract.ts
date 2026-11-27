import { z } from 'zod';
import type { SessionResponse } from '@/modules/auth/domain/models/auth.model';

/** bcrypt considera apenas os primeiros 72 bytes da senha. */
export const MAX_PASSWORD_LENGTH = 72;

export const REFRESH_TOKEN_COOKIE = 'refresh_token';

export const loginRequestSchema = z.object({
  email: z
    .string({ error: 'E-mail é obrigatório.' })
    .trim()
    .min(1, { error: 'E-mail é obrigatório.' })
    .pipe(z.email({ error: 'E-mail inválido.' })),
  password: z
    .string({ error: 'Senha é obrigatória.' })
    .min(1, { error: 'Senha é obrigatória.' })
    .max(MAX_PASSWORD_LENGTH, { error: `Senha deve ter no máximo ${MAX_PASSWORD_LENGTH} caracteres.` }),
});

export type LoginRequestBody = z.infer<typeof loginRequestSchema>;

export type LoginResponseBody = SessionResponse;

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'USER_INACTIVE'
  | 'UNAUTHORIZED'
  | 'INVALID_TOKEN'
  | 'INTERNAL_ERROR';

export interface ApiFieldError {
  readonly field: string;
  readonly message: string;
}

export interface ApiErrorBody {
  readonly error: {
    readonly code: ApiErrorCode;
    readonly message: string;
    readonly details?: readonly ApiFieldError[];
  };
}

export function apiError(code: ApiErrorCode, message: string, details?: readonly ApiFieldError[]): ApiErrorBody {
  return { error: details === undefined ? { code, message } : { code, message, details } };
}
