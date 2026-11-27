import type { AccessToken, TokenClaims } from '@/modules/auth/domain/models/auth.model';

/** Port de saída: emissão de tokens de acesso. */
export interface TokenService {
  issue(claims: TokenClaims): Promise<AccessToken>;
}
