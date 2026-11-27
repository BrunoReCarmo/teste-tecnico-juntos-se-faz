import type { CookieOptions, Request, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ZodError } from 'zod';
import type { ChangePasswordUseCase } from '@/modules/auth/application/use-cases/change-password.use-case';
import type { LoginUseCase } from '@/modules/auth/application/use-cases/login.use-case';
import type { LogoutUseCase } from '@/modules/auth/application/use-cases/logout.use-case';
import type { RefreshTokenUseCase } from '@/modules/auth/application/use-cases/refresh-token.use-case';
import type { RegisterUseCase } from '@/modules/auth/application/use-cases/register.use-case';
import {
  EmailAlreadyInUseError,
  InvalidCredentialsError,
  InvalidEmailError,
  InvalidTokenError,
  UserInactiveError,
} from '@/modules/auth/domain/errors/auth.errors';
import type { AuthenticatedUser } from '@/modules/auth/domain/models/auth.model';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';
import { ApiErrorCode, HttpStatus } from '@/shared/enum';
import { apiError, type ApiErrorBody, type ApiFieldError } from '@/shared/http/api-error';
import { MessageKey, t } from '@/shared/i18n';
import {
  changePasswordRequestSchema,
  loginRequestSchema,
  REFRESH_TOKEN_COOKIE,
  registerRequestSchema,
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

function readRefreshCookie(req: Request): string | undefined {
  const cookies: unknown = req.cookies;
  if (typeof cookies === 'object' && cookies !== null && REFRESH_TOKEN_COOKIE in cookies) {
    const value = (cookies as Record<string, unknown>)[REFRESH_TOKEN_COOKIE];
    return typeof value === 'string' ? value : undefined;
  }
  return undefined;
}

export class LoginController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly registerUseCase: RegisterUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly users: UserRepository,
    private readonly secureCookies: boolean = false,
  ) {}

  private buildCookieOptions(maxAgeSeconds: number): CookieOptions {
    return {
      httpOnly: true,
      secure: this.secureCookies,
      sameSite: 'lax',
      path: '/auth',
      maxAge: maxAgeSeconds * 1000,
    };
  }

  readonly handle = async (req: LoginRequest, res: LoginResponse): Promise<void> => {
    const parsed = loginRequestSchema.safeParse(req.body ?? {});

    if (!parsed.success) {
      res
        .status(HttpStatus.BAD_REQUEST)
        .json(
          apiError(ApiErrorCode.VALIDATION_ERROR, t(MessageKey.AUTH_LOGIN_INVALID_BODY), {
            details: toFieldErrors(parsed.error),
          }),
        );
      return;
    }

    try {
      const { refreshToken, ...session } = await this.loginUseCase.execute(parsed.data);
      res.cookie(REFRESH_TOKEN_COOKIE, refreshToken.value, this.buildCookieOptions(refreshToken.expiresInSeconds));
      res.status(HttpStatus.OK).json(session);
    } catch (error: unknown) {
      if (error instanceof InvalidEmailError) {
        res
          .status(HttpStatus.BAD_REQUEST)
          .json(
            apiError(ApiErrorCode.VALIDATION_ERROR, t(MessageKey.AUTH_LOGIN_INVALID_BODY), {
              details: [{ field: 'email', message: error.message }],
            }),
          );
        return;
      }
      if (error instanceof InvalidCredentialsError) {
        res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.INVALID_CREDENTIALS, error.message));
        return;
      }
      if (error instanceof UserInactiveError) {
        res.status(HttpStatus.FORBIDDEN).json(apiError(ApiErrorCode.USER_INACTIVE, error.message));
        return;
      }
      throw error;
    }
  };

  readonly register = async (req: LoginRequest, res: LoginResponse): Promise<void> => {
    const parsed = registerRequestSchema.safeParse(req.body ?? {});

    if (!parsed.success) {
      res
        .status(HttpStatus.BAD_REQUEST)
        .json(
          apiError(ApiErrorCode.VALIDATION_ERROR, t(MessageKey.AUTH_REGISTER_INVALID_BODY), {
            details: toFieldErrors(parsed.error),
          }),
        );
      return;
    }

    try {
      const { refreshToken, ...session } = await this.registerUseCase.execute(parsed.data);
      res.cookie(REFRESH_TOKEN_COOKIE, refreshToken.value, this.buildCookieOptions(refreshToken.expiresInSeconds));
      res.status(HttpStatus.CREATED).json(session);
    } catch (error: unknown) {
      if (error instanceof InvalidEmailError) {
        res
          .status(HttpStatus.BAD_REQUEST)
          .json(
            apiError(ApiErrorCode.VALIDATION_ERROR, t(MessageKey.AUTH_REGISTER_INVALID_BODY), {
              details: [{ field: 'email', message: error.message }],
            }),
          );
        return;
      }
      if (error instanceof EmailAlreadyInUseError) {
        res.status(HttpStatus.CONFLICT).json(apiError(ApiErrorCode.EMAIL_ALREADY_IN_USE, error.message));
        return;
      }
      throw error;
    }
  };

  readonly refresh = async (req: Request, res: LoginResponse): Promise<void> => {
    const rawRefreshToken = readRefreshCookie(req);
    if (rawRefreshToken === undefined) {
      res
        .status(HttpStatus.UNAUTHORIZED)
        .json(apiError(ApiErrorCode.INVALID_TOKEN, t(MessageKey.AUTH_REFRESH_TOKEN_MISSING)));
      return;
    }

    try {
      const { refreshToken, ...session } = await this.refreshTokenUseCase.execute(rawRefreshToken);
      res.cookie(REFRESH_TOKEN_COOKIE, refreshToken.value, this.buildCookieOptions(refreshToken.expiresInSeconds));
      res.status(HttpStatus.OK).json(session);
    } catch (error: unknown) {
      if (error instanceof InvalidTokenError) {
        res.clearCookie(REFRESH_TOKEN_COOKIE, { path: '/auth' });
        res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.INVALID_TOKEN, error.message));
        return;
      }
      if (error instanceof UserInactiveError) {
        res.clearCookie(REFRESH_TOKEN_COOKIE, { path: '/auth' });
        res.status(HttpStatus.FORBIDDEN).json(apiError(ApiErrorCode.USER_INACTIVE, error.message));
        return;
      }
      throw error;
    }
  };

  readonly logout = async (req: Request, res: Response): Promise<void> => {
    await this.logoutUseCase.execute(readRefreshCookie(req));
    res.clearCookie(REFRESH_TOKEN_COOKIE, { path: '/auth' });
    res.status(HttpStatus.NO_CONTENT).send();
  };

  readonly me = async (req: Request, res: Response<{ user: AuthenticatedUser } | ApiErrorBody>): Promise<void> => {
    if (req.auth === undefined) {
      res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.UNAUTHORIZED, t(MessageKey.AUTH_REQUIRED)));
      return;
    }

    const user = await this.users.findById(req.auth.sub);
    if (user === null || !user.canAuthenticate()) {
      res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.UNAUTHORIZED, t(MessageKey.AUTH_INVALID_SESSION)));
      return;
    }

    res.status(HttpStatus.OK).json({ user: user.toAuthenticatedUser() });
  };

  readonly changePassword = async (
    req: Request,
    res: Response<{ message: string } | ApiErrorBody>,
  ): Promise<void> => {
    if (req.auth === undefined) {
      res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.UNAUTHORIZED, t(MessageKey.AUTH_REQUIRED)));
      return;
    }

    const parsed = changePasswordRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res
        .status(HttpStatus.BAD_REQUEST)
        .json(
          apiError(ApiErrorCode.VALIDATION_ERROR, t(MessageKey.AUTH_CHANGE_PASSWORD_INVALID_BODY), {
            details: toFieldErrors(parsed.error),
          }),
        );
      return;
    }

    try {
      await this.changePasswordUseCase.execute({
        userId: req.auth.sub,
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
      });
      res.status(HttpStatus.OK).json({ message: t(MessageKey.AUTH_PASSWORD_UPDATED) });
    } catch (error: unknown) {
      if (error instanceof InvalidCredentialsError) {
        res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.INVALID_CREDENTIALS, error.message));
        return;
      }
      if (error instanceof UserInactiveError) {
        res.status(HttpStatus.FORBIDDEN).json(apiError(ApiErrorCode.USER_INACTIVE, error.message));
        return;
      }
      throw error;
    }
  };
}
