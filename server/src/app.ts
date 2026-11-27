import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import type { PaymentGatewayEnv } from '@/config/env';
import { optionalAuth } from '@/modules/auth/adapters/in/http/auth.middleware';
import { createAuthModule, type AuthModuleDependencies } from '@/modules/auth/auth.module';
import type { PaymentGatewayPort } from '@/modules/payments/domain/ports/payment-gateway.port';
import type { TransactionRepository } from '@/modules/payments/domain/ports/transaction-repository.port';
import { createPaymentsModule } from '@/modules/payments/payments.module';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';
import type { ReviewRepository } from '@/modules/products/domain/ports/review-repository.port';
import { createProductsModule } from '@/modules/products/products.module';
import { errorHandler } from '@/shared/http/error-handler';

export interface AppOptions {
  readonly auth: AuthModuleDependencies;
  readonly productRepository?: ProductRepository;
  readonly reviewRepository?: ReviewRepository;
  readonly transactionRepository?: TransactionRepository;
  readonly paymentGateway?: PaymentGatewayPort;
  readonly paymentEnv?: PaymentGatewayEnv;
  readonly corsOrigin?: string;
}

export function createApp(options: AppOptions): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(compression());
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
      reviewRepository: options.reviewRepository,
      tokenService: options.auth.tokenService,
    }).router,
  );
  app.use(
    createPaymentsModule({
      productRepository: options.productRepository,
      transactionRepository: options.transactionRepository,
      paymentGateway: options.paymentGateway,
      paymentEnv: options.paymentEnv,
      tokenService: options.auth.tokenService,
    }).router,
  );

  app.use(errorHandler);

  return app;
}
