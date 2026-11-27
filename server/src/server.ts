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
import { InMemoryProductRepository } from '@/modules/products/adapters/out/persistence/in-memory-product.repository';
import { PostgresProductRepository } from '@/modules/products/adapters/out/persistence/postgres-product.repository';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';

interface PersistenceAdapters {
  readonly userRepository: UserRepository;
  readonly refreshTokenRepository: RefreshTokenRepository;
  readonly productRepository: ProductRepository;
}

async function buildPersistence(env: Env, hasher: PasswordHasher): Promise<PersistenceAdapters> {
  if (env.databaseUrl !== undefined) {
    const sql = createPgSqlClient(new Pool({ connectionString: env.databaseUrl }));
    return {
      userRepository: new PostgresUserRepository(sql),
      refreshTokenRepository: new PostgresRefreshTokenRepository(sql),
      productRepository: new PostgresProductRepository(sql),
    };
  }

  const users = await loadMockUsers(hasher);
  console.warn(
    `[server] DATABASE_URL não definida: usando repositórios em memória (${users.length} usuário(s) de mocks/users.json + catálogo seed de produtos).`,
  );

  return {
    userRepository: new InMemoryUserRepository(users),
    refreshTokenRepository: new InMemoryRefreshTokenRepository(),
    productRepository: new InMemoryProductRepository(),
  };
}

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const passwordHasher = new BcryptPasswordHasher(env.bcryptSaltRounds);
  const persistence = await buildPersistence(env, passwordHasher);

  const app = createApp({
    corsOrigin: env.corsOrigin,
    productRepository: persistence.productRepository,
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
