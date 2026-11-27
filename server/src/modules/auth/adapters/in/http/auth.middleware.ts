import type { NextFunction, Request, Response } from 'express';
import { InvalidTokenError } from '@/modules/auth/domain/errors/auth.errors';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import { ApiErrorCode, HttpStatus } from '@/shared/enum';
import { apiError, type ApiErrorBody } from '@/shared/http/api-error';
import { MessageKey, t } from '@/shared/i18n';

function extractBearerToken(headerValue: string | undefined): string | null {
  if (headerValue === undefined) {
    return null;
  }
  const [scheme, token, ...rest] = headerValue.trim().split(/\s+/);
  if (scheme !== 'Bearer' || token === undefined || token.length === 0 || rest.length > 0) {
    return null;
  }
  return token;
}

/** Exige `Authorization: Bearer <accessToken>` válido. */
export function requireAuth(tokenService: TokenService) {
  return async (req: Request, res: Response<ApiErrorBody>, next: NextFunction): Promise<void> => {
    const token = extractBearerToken(req.headers.authorization);
    if (token === null) {
      res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.UNAUTHORIZED, t(MessageKey.AUTH_REQUIRED)));
      return;
    }

    try {
      req.auth = await tokenService.verifyAccessToken(token);
      next();
    } catch (error: unknown) {
      if (error instanceof InvalidTokenError) {
        res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.INVALID_TOKEN, error.message));
        return;
      }
      next(error);
    }
  };
}

/**
 * Permite rotas públicas que adaptam a resposta quando o usuário está autenticado.
 * Se não houver header `Authorization`, segue sem `req.auth`. Se houver, valida o token.
 */
export function optionalAuth(tokenService: TokenService) {
  return async (req: Request, res: Response<ApiErrorBody>, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    if (authHeader === undefined || authHeader.trim().length === 0) {
      next();
      return;
    }

    const token = extractBearerToken(authHeader);
    if (token === null) {
      res
        .status(HttpStatus.UNAUTHORIZED)
        .json(apiError(ApiErrorCode.INVALID_TOKEN, t(MessageKey.AUTH_TOKEN_FORMAT_INVALID)));
      return;
    }

    try {
      req.auth = await tokenService.verifyAccessToken(token);
      next();
    } catch (error: unknown) {
      if (error instanceof InvalidTokenError) {
        res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.INVALID_TOKEN, error.message));
        return;
      }
      next(error);
    }
  };
}
