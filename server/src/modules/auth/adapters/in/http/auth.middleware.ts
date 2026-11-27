import type { NextFunction, Request, Response } from 'express';
import { InvalidTokenError } from '@/modules/auth/domain/errors/auth.errors';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import { apiError, type ApiErrorBody } from './login.contract';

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
      res.status(401).json(apiError('UNAUTHORIZED', 'Autenticação obrigatória.'));
      return;
    }

    try {
      req.auth = await tokenService.verifyAccessToken(token);
      next();
    } catch (error: unknown) {
      if (error instanceof InvalidTokenError) {
        res.status(401).json(apiError('INVALID_TOKEN', error.message));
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
      res.status(401).json(apiError('INVALID_TOKEN', 'Formato de token inválido.'));
      return;
    }

    try {
      req.auth = await tokenService.verifyAccessToken(token);
      next();
    } catch (error: unknown) {
      if (error instanceof InvalidTokenError) {
        res.status(401).json(apiError('INVALID_TOKEN', error.message));
        return;
      }
      next(error);
    }
  };
}
