import { describe, expect, it } from 'vitest';
import { User } from '@/modules/auth/domain/entities/user.entity';
import { InvalidEmailError, InvalidUserError } from '@/modules/auth/domain/errors/auth.errors';
import { Email } from '@/modules/auth/domain/value-objects/email';
import { makeUser } from '../fakes';

describe('Email (value object)', () => {
  it('normaliza com trim e lowercase', () => {
    expect(Email.create('  Maria@Example.COM ').value).toBe('maria@example.com');
  });

  it.each(['', 'sem-arroba', 'a@b', 'a b@c.com'])('rejeita e-mail inválido "%s"', (raw) => {
    expect(() => Email.create(raw)).toThrow(InvalidEmailError);
  });
});

describe('User (entity)', () => {
  it('expõe apenas dados públicos em toAuthenticatedUser', () => {
    const user = makeUser();
    const publicUser = user.toAuthenticatedUser();

    expect(publicUser).toEqual({ id: 'user-1', name: 'Maria Silva', email: 'maria@example.com' });
    expect(publicUser).not.toHaveProperty('passwordHash');
  });

  it('só permite autenticação de usuários ativos', () => {
    expect(makeUser({ isActive: true }).canAuthenticate()).toBe(true);
    expect(makeUser({ isActive: false }).canAuthenticate()).toBe(false);
  });

  it('valida invariantes ao reconstituir', () => {
    expect(() => makeUser({ id: ' ' })).toThrow(InvalidUserError);
    expect(() => makeUser({ name: '' })).toThrow(InvalidUserError);
    expect(() => makeUser({ passwordHash: '' })).toThrow(InvalidUserError);
    expect(() => makeUser({ email: 'invalido' })).toThrow(InvalidEmailError);
  });

  it('é uma instância de User', () => {
    expect(makeUser()).toBeInstanceOf(User);
  });
});
