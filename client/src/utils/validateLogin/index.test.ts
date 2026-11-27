import { describe, expect, it } from 'vitest';
import { hasErrors, validateLogin } from '.';

describe('validateLogin', () => {
  it('exige e-mail e senha', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'E-mail é obrigatório.',
      password: 'Senha é obrigatória.',
    });
  });

  it('valida o formato do e-mail', () => {
    expect(validateLogin({ email: 'abc', password: 'x' })).toEqual({ email: 'E-mail inválido.' });
    expect(validateLogin({ email: '   ', password: 'x' })).toEqual({ email: 'E-mail é obrigatório.' });
  });

  it('aceita credenciais válidas', () => {
    expect(validateLogin({ email: ' maria@example.com ', password: 'Senha@123' })).toEqual({});
  });

  it('hasErrors', () => {
    expect(hasErrors({})).toBe(false);
    expect(hasErrors({ email: 'x' })).toBe(true);
  });
});
