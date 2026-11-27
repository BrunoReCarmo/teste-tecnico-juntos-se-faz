import type { TokenClaims } from '@/modules/auth/domain/models/auth.model';

declare global {
  namespace Express {
    interface Request {
      auth?: TokenClaims;
    }
  }
}

export {};
