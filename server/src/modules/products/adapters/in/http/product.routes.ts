import { Router } from 'express';
import { optionalAuth } from '@/modules/auth/adapters/in/http/auth.middleware';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import type { ProductController } from './product.controller';

export const PRODUCTS_ROUTE = '/products';
export const CART_VALIDATE_ROUTE = '/cart/validate';

export function createProductsRouter(controller: ProductController, tokenService: TokenService): Router {
  const router = Router();
  const maybeAuth = optionalAuth(tokenService);

  router.get(PRODUCTS_ROUTE, maybeAuth, controller.list);
  router.get(`${PRODUCTS_ROUTE}/:idOrSlug`, maybeAuth, controller.detail);
  router.post(CART_VALIDATE_ROUTE, maybeAuth, controller.validateCartItem);

  return router;
}
