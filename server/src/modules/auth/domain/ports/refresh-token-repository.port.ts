import type { RefreshTokenRecord } from '@/modules/auth/domain/models/auth.model';

/** Port de saída: persistência e revogação de refresh tokens. */
export interface RefreshTokenRepository {
  save(record: RefreshTokenRecord): Promise<void>;
  findByTokenHash(tokenHash: string): Promise<RefreshTokenRecord | null>;
  revokeByTokenHash(tokenHash: string): Promise<void>;
}
