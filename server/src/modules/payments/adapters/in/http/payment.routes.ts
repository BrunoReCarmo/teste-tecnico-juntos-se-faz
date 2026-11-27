import { Router } from 'express';
import { requireAuth } from '@/modules/auth/adapters/in/http/auth.middleware';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import type { PaymentController } from './payment.controller';

export const TRANSACTIONS_ROUTE = '/transactions';
export const CHECKOUT_ROUTE = '/checkout';

export function createPaymentsRouter(controller: PaymentController, tokenService: TokenService): Router {
  const router = Router();
  const protectedRoute = requireAuth(tokenService);

  router.get(TRANSACTIONS_ROUTE, protectedRoute, controller.listTransactions);
  router.get(`${TRANSACTIONS_ROUTE}/:id`, protectedRoute, controller.getTransaction);
  router.post(CHECKOUT_ROUTE, protectedRoute, controller.checkout);

  return router;
}
