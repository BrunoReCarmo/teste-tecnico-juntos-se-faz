import type { User } from '@/modules/auth/domain/entities/user.entity';
import type { Email } from '@/modules/auth/domain/value-objects/email';

/** Port de saída: acesso a usuários persistidos. */
export interface UserRepository {
  findByEmail(email: Email): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(user: User): Promise<void>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;
}
