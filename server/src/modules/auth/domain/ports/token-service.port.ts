import type { AccessToken, TokenClaims } from '@/modules/auth/domain/models/auth.model';

/** Port de saída: emissão e verificação de access tokens e refresh tokens. */
export interface TokenService {
  issue(claims: TokenClaims): Promise<AccessToken>;
  verifyAccessToken(token: string): Promise<TokenClaims>;
  issueRefreshToken(claims: TokenClaims): Promise<AccessToken>;
  verifyRefreshToken(token: string): Promise<TokenClaims>;
}
