import { z } from 'zod';
import type { SessionResponse } from '@/modules/auth/domain/models/auth.model';
import { MessageKey, t } from '@/shared/i18n';

export { apiError, type ApiErrorBody, type ApiFieldError } from '@/shared/http/api-error';

/** bcrypt considera apenas os primeiros 72 bytes da senha. */
export const MAX_PASSWORD_LENGTH = 72;
export const MIN_PASSWORD_LENGTH = 6;
export const MIN_NAME_LENGTH = 2;

export const REFRESH_TOKEN_COOKIE = 'refresh_token';

export const loginRequestSchema = z.object({
  email: z
    .string({ error: t(MessageKey.AUTH_EMAIL_REQUIRED) })
    .trim()
    .min(1, { error: t(MessageKey.AUTH_EMAIL_REQUIRED) })
    .pipe(z.email({ error: t(MessageKey.AUTH_EMAIL_INVALID) })),
  password: z
    .string({ error: t(MessageKey.AUTH_PASSWORD_REQUIRED) })
    .min(1, { error: t(MessageKey.AUTH_PASSWORD_REQUIRED) })
    .max(MAX_PASSWORD_LENGTH, { error: t(MessageKey.AUTH_PASSWORD_MAX_LENGTH, { max: MAX_PASSWORD_LENGTH }) }),
});

export const registerRequestSchema = z.object({
  name: z
    .string({ error: t(MessageKey.AUTH_NAME_REQUIRED) })
    .trim()
    .min(MIN_NAME_LENGTH, { error: t(MessageKey.AUTH_NAME_MIN_LENGTH, { min: MIN_NAME_LENGTH }) }),
  email: z
    .string({ error: t(MessageKey.AUTH_EMAIL_REQUIRED) })
    .trim()
    .min(1, { error: t(MessageKey.AUTH_EMAIL_REQUIRED) })
    .pipe(z.email({ error: t(MessageKey.AUTH_EMAIL_INVALID) })),
  password: z
    .string({ error: t(MessageKey.AUTH_PASSWORD_REQUIRED) })
    .min(MIN_PASSWORD_LENGTH, { error: t(MessageKey.AUTH_PASSWORD_MIN_LENGTH, { min: MIN_PASSWORD_LENGTH }) })
    .max(MAX_PASSWORD_LENGTH, { error: t(MessageKey.AUTH_PASSWORD_MAX_LENGTH, { max: MAX_PASSWORD_LENGTH }) }),
});

export const changePasswordRequestSchema = z.object({
  currentPassword: z
    .string({ error: t(MessageKey.AUTH_PASSWORD_REQUIRED) })
    .min(1, { error: t(MessageKey.AUTH_PASSWORD_REQUIRED) })
    .max(MAX_PASSWORD_LENGTH, { error: t(MessageKey.AUTH_PASSWORD_MAX_LENGTH, { max: MAX_PASSWORD_LENGTH }) }),
  newPassword: z
    .string({ error: t(MessageKey.AUTH_PASSWORD_REQUIRED) })
    .min(MIN_PASSWORD_LENGTH, { error: t(MessageKey.AUTH_PASSWORD_MIN_LENGTH, { min: MIN_PASSWORD_LENGTH }) })
    .max(MAX_PASSWORD_LENGTH, { error: t(MessageKey.AUTH_PASSWORD_MAX_LENGTH, { max: MAX_PASSWORD_LENGTH }) }),
});

export type LoginRequestBody = z.infer<typeof loginRequestSchema>;
export type RegisterRequestBody = z.infer<typeof registerRequestSchema>;
export type ChangePasswordRequestBody = z.infer<typeof changePasswordRequestSchema>;

export type LoginResponseBody = SessionResponse;
