import type { NextFunction, Request, Response } from 'express';
import { ApiErrorCode, HttpStatus } from '@/shared/enum';
import { apiError, type ApiErrorBody } from '@/shared/http/api-error';
import { MessageKey, t } from '@/shared/i18n';

function isMalformedJsonError(error: unknown): boolean {
  return error instanceof SyntaxError && 'status' in error && error.status === HttpStatus.BAD_REQUEST;
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response<ApiErrorBody>,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (isMalformedJsonError(error)) {
    res
      .status(HttpStatus.BAD_REQUEST)
      .json(apiError(ApiErrorCode.VALIDATION_ERROR, t(MessageKey.COMMON_INVALID_JSON)));
    return;
  }

  console.error('[server] erro inesperado', error);
  res
    .status(HttpStatus.INTERNAL_SERVER_ERROR)
    .json(apiError(ApiErrorCode.INTERNAL_ERROR, t(MessageKey.COMMON_INTERNAL_ERROR)));
}
