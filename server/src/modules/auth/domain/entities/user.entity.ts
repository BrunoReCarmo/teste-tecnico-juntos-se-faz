import { InvalidUserError } from '@/modules/auth/domain/errors/auth.errors';
import type { AuthenticatedUser } from '@/modules/auth/domain/models/auth.model';
import { Email } from '@/modules/auth/domain/value-objects/email';

/** Dados primitivos usados para reconstituir um usuário vindo da persistência. */
export interface UserSnapshot {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly passwordHash: string;
  readonly isActive: boolean;
  readonly createdAt: Date;
}

interface UserProps {
  readonly id: string;
  readonly name: string;
  readonly email: Email;
  readonly passwordHash: string;
  readonly isActive: boolean;
  readonly createdAt: Date;
}

export class User {
  private constructor(private readonly props: UserProps) {}

  static restore(snapshot: UserSnapshot): User {
    if (snapshot.id.trim().length === 0) {
      throw new InvalidUserError('id é obrigatório');
    }
    if (snapshot.name.trim().length === 0) {
      throw new InvalidUserError('nome é obrigatório');
    }
    if (snapshot.passwordHash.length === 0) {
      throw new InvalidUserError('hash de senha é obrigatório');
    }

    return new User({
      id: snapshot.id,
      name: snapshot.name.trim(),
      email: Email.create(snapshot.email),
      passwordHash: snapshot.passwordHash,
      isActive: snapshot.isActive,
      createdAt: snapshot.createdAt,
    });
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get email(): Email {
    return this.props.email;
  }

  get passwordHash(): string {
    return this.props.passwordHash;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  /** Regra de negócio: somente usuários ativos podem se autenticar. */
  canAuthenticate(): boolean {
    return this.props.isActive;
  }

  toAuthenticatedUser(): AuthenticatedUser {
    return { id: this.props.id, name: this.props.name, email: this.props.email.value };
  }
}
