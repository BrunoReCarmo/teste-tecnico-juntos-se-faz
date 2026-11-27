import type { Request, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ZodError } from 'zod';
import type { LoginUseCase } from '@/modules/auth/application/use-cases/login.use-case';
import {
  InvalidCredentialsError,
  InvalidEmailError,
  UserInactiveError,
} from '@/modules/auth/domain/errors/auth.errors';
import {
  apiError,
  loginRequestSchema,
  type ApiErrorBody,
  type ApiFieldError,
  type LoginResponseBody,
} from './login.contract';

type LoginRequest = Request<ParamsDictionary, LoginResponseBody | ApiErrorBody, unknown>;
type LoginResponse = Response<LoginResponseBody | ApiErrorBody>;

function toFieldErrors(error: ZodError): ApiFieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.map(String).join('.') : 'body',
    message: issue.message,
  }));
}

export class LoginController {
  constructor(private readonly loginUseCase: LoginUseCase) {}

  readonly handle = async (req: LoginRequest, res: LoginResponse): Promise<void> => {
    const parsed = loginRequestSchema.safeParse(req.body ?? {});

    if (!parsed.success) {
      res.status(400).json(apiError('VALIDATION_ERROR', 'Dados de login inválidos.', toFieldErrors(parsed.error)));
      return;
    }

    try {
      const result = await this.loginUseCase.execute(parsed.data);
      res.status(200).json(result);
    } catch (error: unknown) {
      if (error instanceof InvalidEmailError) {
        res.status(400).json(apiError('VALIDATION_ERROR', 'Dados de login inválidos.', [{ field: 'email', message: error.message }]));
        return;
      }
      if (error instanceof InvalidCredentialsError) {
        res.status(401).json(apiError('INVALID_CREDENTIALS', error.message));
        return;
      }
      if (error instanceof UserInactiveError) {
        res.status(403).json(apiError('USER_INACTIVE', error.message));
        return;
      }
      throw error;
    }
  };
}
