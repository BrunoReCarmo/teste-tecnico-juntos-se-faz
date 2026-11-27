import { Router } from 'express';
import type { LoginController } from './login.controller';

export const LOGIN_ROUTE = '/auth/login';

export function createAuthRouter(loginController: LoginController): Router {
  const router = Router();

  router.post(LOGIN_ROUTE, loginController.handle);

  return router;
}
