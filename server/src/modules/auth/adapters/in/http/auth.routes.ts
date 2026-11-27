import { Router } from 'express';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import { requireAuth } from './auth.middleware';
import type { LoginController } from './login.controller';

export const LOGIN_ROUTE = '/auth/login';
export const REGISTER_ROUTE = '/auth/register';
export const REFRESH_ROUTE = '/auth/refresh';
export const LOGOUT_ROUTE = '/auth/logout';
export const ME_ROUTE = '/auth/me';
export const CHANGE_PASSWORD_ROUTE = '/auth/password';

export function createAuthRouter(loginController: LoginController, tokenService: TokenService): Router {
  const router = Router();
  const protectedRoute = requireAuth(tokenService);

  router.post(LOGIN_ROUTE, loginController.handle);
  router.post(REGISTER_ROUTE, loginController.register);
  router.post(REFRESH_ROUTE, loginController.refresh);
  router.post(LOGOUT_ROUTE, loginController.logout);
  router.get(ME_ROUTE, protectedRoute, loginController.me);
  router.patch(CHANGE_PASSWORD_ROUTE, protectedRoute, loginController.changePassword);

  return router;
}
