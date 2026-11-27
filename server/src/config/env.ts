export interface PaymentGatewayEnv {
  readonly juntosSeFazApiUrl: string | undefined;
  readonly juntosSeFazApiKey: string | undefined;
  readonly pagsmileApiUrl: string | undefined;
  readonly pagsmileAppId: string | undefined;
  readonly pagsmileSecurityKey: string | undefined;
  readonly sandboxMode: boolean;
}

export interface Env {
  readonly port: number;
  readonly nodeEnv: string;
  readonly jwtSecret: string;
  readonly jwtExpiresInSeconds: number;
  readonly jwtRefreshSecret: string;
  readonly jwtRefreshExpiresInSeconds: number;
  readonly bcryptSaltRounds: number;
  readonly databaseUrl: string | undefined;
  readonly corsOrigin: string;
  readonly payments: PaymentGatewayEnv;
}

const DEV_JWT_SECRET = 'dev-only-secret-change-me';
const DEV_JWT_REFRESH_SECRET = 'dev-only-refresh-secret-change-me';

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

function readOptional(source: NodeJS.ProcessEnv, key: string): string | undefined {
  const value = source[key]?.trim();
  return value && value.length > 0 ? value : undefined;
}

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const nodeEnv = source.NODE_ENV ?? 'development';
  const jwtSecret = source.JWT_SECRET ?? DEV_JWT_SECRET;
  const jwtRefreshSecret = source.JWT_REFRESH_SECRET ?? DEV_JWT_REFRESH_SECRET;

  if (nodeEnv === 'production' && (jwtSecret === DEV_JWT_SECRET || jwtRefreshSecret === DEV_JWT_REFRESH_SECRET)) {
    throw new Error('JWT_SECRET e JWT_REFRESH_SECRET devem ser definidos em produção.');
  }

  return {
    port: readInt(source, 'PORT', 3333),
    nodeEnv,
    jwtSecret,
    jwtExpiresInSeconds: readInt(source, 'JWT_EXPIRES_IN_SECONDS', 900),
    jwtRefreshSecret,
    jwtRefreshExpiresInSeconds: readInt(source, 'JWT_REFRESH_EXPIRES_IN_SECONDS', 60 * 60 * 24 * 7),
    bcryptSaltRounds: readInt(source, 'BCRYPT_SALT_ROUNDS', 10),
    databaseUrl: readOptional(source, 'DATABASE_URL'),
    corsOrigin: source.CORS_ORIGIN ?? 'http://localhost:3000',
    payments: {
      juntosSeFazApiUrl: readOptional(source, 'JUNTOS_SE_FAZ_API_URL'),
      juntosSeFazApiKey: readOptional(source, 'JUNTOS_SE_FAZ_API_KEY'),
      pagsmileApiUrl: readOptional(source, 'PAGSMILE_API_URL'),
      pagsmileAppId: readOptional(source, 'PAGSMILE_APP_ID'),
      pagsmileSecurityKey: readOptional(source, 'PAGSMILE_SECURITY_KEY'),
      sandboxMode: nodeEnv !== 'production' && source.PAYMENT_SANDBOX_MODE === 'true',
    },
  };
}
