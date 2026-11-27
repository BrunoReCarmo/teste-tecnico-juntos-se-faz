import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import { optionalAuth } from '@/modules/auth/adapters/in/http/auth.middleware';
import { createAuthModule, type AuthModuleDependencies } from '@/modules/auth/auth.module';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';
import { createProductsModule } from '@/modules/products/products.module';
import { errorHandler } from '@/shared/http/error-handler';

export interface AppOptions {
  readonly auth: AuthModuleDependencies;
  readonly productRepository?: ProductRepository;
  readonly corsOrigin?: string;
}

export function createApp(options: AppOptions): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(
    cors({
      origin: options.corsOrigin ?? true,
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '10kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Rota pública da loja que funciona com ou sem autenticação (optionalAuth).
  app.get('/store/status', optionalAuth(options.auth.tokenService), (req, res) => {
    res.json({
      store: 'Juntos se Faz',
      isAuthenticated: req.auth !== undefined,
      userId: req.auth?.sub ?? null,
    });
  });

  app.use(createAuthModule(options.auth).router);
  app.use(
    createProductsModule({
      productRepository: options.productRepository,
      tokenService: options.auth.tokenService,
    }).router,
  );

  app.use(errorHandler);

  return app;
}
