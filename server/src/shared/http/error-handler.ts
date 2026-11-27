import type { NextFunction, Request, Response } from 'express';
import { apiError, type ApiErrorBody } from '@/modules/auth/adapters/in/http/login.contract';

function isMalformedJsonError(error: unknown): boolean {
  return error instanceof SyntaxError && 'status' in error && error.status === 400;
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
    res.status(400).json(apiError('VALIDATION_ERROR', 'Corpo da requisição não é um JSON válido.'));
    return;
  }

  console.error('[server] erro inesperado', error);
  res.status(500).json(apiError('INTERNAL_ERROR', 'Erro interno do servidor.'));
}
