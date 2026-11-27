import cors from 'cors';
import express, { type Express } from 'express';
import { createAuthModule, type AuthModuleDependencies } from './modules/auth/auth.module';
import { errorHandler } from './shared/http/error-handler';

export interface AppOptions {
  readonly auth: AuthModuleDependencies;
  readonly corsOrigin?: string;
}

export function createApp(options: AppOptions): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors(options.corsOrigin ? { origin: options.corsOrigin } : undefined));
  app.use(express.json({ limit: '10kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(createAuthModule(options.auth).router);

  app.use(errorHandler);

  return app;
}
