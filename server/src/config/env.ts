export interface Env {
  readonly port: number;
  readonly nodeEnv: string;
  readonly jwtSecret: string;
  readonly jwtExpiresInSeconds: number;
  readonly bcryptSaltRounds: number;
  readonly databaseUrl: string | undefined;
  readonly corsOrigin: string;
}

const DEV_JWT_SECRET = 'dev-only-secret-change-me';

function readInt(source: NodeJS.ProcessEnv, key: string, fallback: number): number {
  const raw = source[key];
  if (raw === undefined || raw.trim() === '') {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Variável de ambiente ${key} deve ser um inteiro positivo.`);
  }
  return parsed;
}

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const nodeEnv = source.NODE_ENV ?? 'development';
  const jwtSecret = source.JWT_SECRET ?? DEV_JWT_SECRET;

  if (nodeEnv === 'production' && jwtSecret === DEV_JWT_SECRET) {
    throw new Error('JWT_SECRET deve ser definido em produção.');
  }

  return {
    port: readInt(source, 'PORT', 3333),
    nodeEnv,
    jwtSecret,
    jwtExpiresInSeconds: readInt(source, 'JWT_EXPIRES_IN_SECONDS', 3600),
    bcryptSaltRounds: readInt(source, 'BCRYPT_SALT_ROUNDS', 10),
    databaseUrl: source.DATABASE_URL?.trim() || undefined,
    corsOrigin: source.CORS_ORIGIN ?? 'http://localhost:3000',
  };
}
