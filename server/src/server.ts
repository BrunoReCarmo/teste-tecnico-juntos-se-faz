import { Pool } from 'pg';
import { createApp } from '@/app';
import { loadEnv, type Env } from '@/config/env';
import { loadMockUsers } from '@/config/mock-users';
import { BcryptPasswordHasher } from '@/modules/auth/adapters/out/crypto/bcrypt-password-hasher';
import { InMemoryUserRepository } from '@/modules/auth/adapters/out/persistence/in-memory-user.repository';
import { PostgresUserRepository } from '@/modules/auth/adapters/out/persistence/postgres-user.repository';
import { createPgSqlClient } from '@/modules/auth/adapters/out/persistence/sql-client';
import { JwtTokenService } from '@/modules/auth/adapters/out/token/jwt-token-service';
import type { PasswordHasher } from '@/modules/auth/domain/ports/password-hasher.port';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';

async function buildUserRepository(env: Env, hasher: PasswordHasher): Promise<UserRepository> {
  if (env.databaseUrl !== undefined) {
    return new PostgresUserRepository(createPgSqlClient(new Pool({ connectionString: env.databaseUrl })));
  }

  const users = await loadMockUsers(hasher);
  console.warn(
    `[server] DATABASE_URL não definida: usando repositório em memória com ${users.length} usuário(s) de mocks/users.json.`,
  );

  return new InMemoryUserRepository(users);
}

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const passwordHasher = new BcryptPasswordHasher(env.bcryptSaltRounds);

  const app = createApp({
    corsOrigin: env.corsOrigin,
    auth: {
      userRepository: await buildUserRepository(env, passwordHasher),
      passwordHasher,
      tokenService: new JwtTokenService(env.jwtSecret, env.jwtExpiresInSeconds),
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
