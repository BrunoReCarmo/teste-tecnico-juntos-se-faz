import 'dotenv/config';
import { Pool } from 'pg';
import { createApp } from '@/app';
import { loadEnv, type Env } from '@/config/env';
import { loadMockUsers } from '@/config/mock-users';
import { BcryptPasswordHasher } from '@/modules/auth/adapters/out/crypto/bcrypt-password-hasher';
import { InMemoryRefreshTokenRepository } from '@/modules/auth/adapters/out/persistence/in-memory-refresh-token.repository';
import { InMemoryUserRepository } from '@/modules/auth/adapters/out/persistence/in-memory-user.repository';
import { PostgresRefreshTokenRepository } from '@/modules/auth/adapters/out/persistence/postgres-refresh-token.repository';
import { PostgresUserRepository } from '@/modules/auth/adapters/out/persistence/postgres-user.repository';
import { createPgSqlClient } from '@/modules/auth/adapters/out/persistence/sql-client';
import { JwtTokenService } from '@/modules/auth/adapters/out/token/jwt-token-service';
import type { PasswordHasher } from '@/modules/auth/domain/ports/password-hasher.port';
import type { RefreshTokenRepository } from '@/modules/auth/domain/ports/refresh-token-repository.port';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';
import { InMemoryTransactionRepository } from '@/modules/payments/adapters/out/persistence/in-memory-transaction.repository';
import { PostgresTransactionRepository } from '@/modules/payments/adapters/out/persistence/postgres-transaction.repository';
import type { TransactionRepository } from '@/modules/payments/domain/ports/transaction-repository.port';
import { InMemoryProductRepository } from '@/modules/products/adapters/out/persistence/in-memory-product.repository';
import { InMemoryReviewRepository } from '@/modules/products/adapters/out/persistence/in-memory-review.repository';
import { PostgresProductRepository } from '@/modules/products/adapters/out/persistence/postgres-product.repository';
import { PostgresReviewRepository } from '@/modules/products/adapters/out/persistence/postgres-review.repository';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';
import type { ReviewRepository } from '@/modules/products/domain/ports/review-repository.port';

interface PersistenceAdapters {
  readonly userRepository: UserRepository;
  readonly refreshTokenRepository: RefreshTokenRepository;
  readonly productRepository: ProductRepository;
  readonly reviewRepository: ReviewRepository;
  readonly transactionRepository: TransactionRepository;
}

async function buildPersistence(env: Env, hasher: PasswordHasher): Promise<PersistenceAdapters> {
  if (env.databaseUrl !== undefined) {
    const sql = createPgSqlClient(new Pool({ connectionString: env.databaseUrl }));
    return {
      userRepository: new PostgresUserRepository(sql),
      refreshTokenRepository: new PostgresRefreshTokenRepository(sql),
      productRepository: new PostgresProductRepository(sql),
      reviewRepository: new PostgresReviewRepository(sql),
      transactionRepository: new PostgresTransactionRepository(sql),
    };
  }

  const users = await loadMockUsers(hasher);
  console.warn(
    `[server] DATABASE_URL não definida: usando repositórios em memória (${users.length} usuário(s), produtos, avaliações e transações mockadas).`,
  );

  return {
    userRepository: new InMemoryUserRepository(users),
    refreshTokenRepository: new InMemoryRefreshTokenRepository(),
    productRepository: new InMemoryProductRepository(),
    reviewRepository: new InMemoryReviewRepository(),
    transactionRepository: new InMemoryTransactionRepository(),
  };
}

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const passwordHasher = new BcryptPasswordHasher(env.bcryptSaltRounds);
  const persistence = await buildPersistence(env, passwordHasher);

  const app = createApp({
    corsOrigin: env.corsOrigin,
    productRepository: persistence.productRepository,
    reviewRepository: persistence.reviewRepository,
    transactionRepository: persistence.transactionRepository,
    paymentEnv: env.payments,
    auth: {
      userRepository: persistence.userRepository,
      refreshTokenRepository: persistence.refreshTokenRepository,
      passwordHasher,
      tokenService: new JwtTokenService(
        env.jwtSecret,
        env.jwtExpiresInSeconds,
        env.jwtRefreshSecret,
        env.jwtRefreshExpiresInSeconds,
      ),
      secureCookies: env.nodeEnv === 'production',
    },
  });

  app.listen(env.port, () => {
    console.log(`[server] rodando na porta ${env.port}`);
  });
}

bootstrap().catch((error: unknown) => {
  console.error('[server] falha ao iniciar', error);
  process.exit(1);
});
