import { act, renderHook, waitFor } from '@testing-library/react';
import type { ChangeEvent, FormEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { LoginField } from '@/enum';
import { createWrapper, installFakeLoginServer, LOGIN_SUCCESS, VALID_CREDENTIALS } from '@/test/utils';
import { useLoginForm } from '.';

function changeEvent(name: string, value: string): ChangeEvent<HTMLInputElement> {
  const input = document.createElement('input');
  input.name = name;
  input.value = value;
  return { target: input } as ChangeEvent<HTMLInputElement>;
}

function submitEvent(): FormEvent<HTMLFormElement> {
  return { preventDefault: vi.fn() } as unknown as FormEvent<HTMLFormElement>;
}

function setup() {
  const adapter = installFakeLoginServer();
  const { Wrapper } = createWrapper();
  const hook = renderHook(() => useLoginForm({ apiBaseUrl: 'http://api.test' }), { wrapper: Wrapper });
  return { adapter, ...hook };
}

describe('useLoginForm', () => {
  it('não exibe erros antes do primeiro submit', () => {
    const { result } = setup();
    expect(result.current.errors).toEqual({});
    expect(result.current.values).toEqual({ email: '', password: '' });
  });

  it('valida no submit e não chama o server com dados inválidos', () => {
    const { result, adapter } = setup();

    act(() => result.current.handleSubmit(submitEvent()));

    expect(result.current.errors).toEqual({ email: 'E-mail é obrigatório.', password: 'Senha é obrigatória.' });
    expect(adapter).not.toHaveBeenCalled();
  });

  it('atualiza valores e autentica com sucesso', async () => {
    const { result } = setup();

    act(() => result.current.handleChange(changeEvent(LoginField.EMAIL, VALID_CREDENTIALS.email)));
    act(() => result.current.handleChange(changeEvent(LoginField.PASSWORD, VALID_CREDENTIALS.password)));
    act(() => result.current.handleSubmit(submitEvent()));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.user).toEqual(LOGIN_SUCCESS.user);
  });

  it('expõe formError em credenciais inválidas e limpa ao editar', async () => {
    const { result } = setup();

    act(() => result.current.handleChange(changeEvent(LoginField.EMAIL, VALID_CREDENTIALS.email)));
    act(() => result.current.handleChange(changeEvent(LoginField.PASSWORD, 'errada')));
    act(() => result.current.handleSubmit(submitEvent()));

    await waitFor(() => expect(result.current.formError).toBe('E-mail ou senha inválidos.'));

    act(() => result.current.handleChange(changeEvent(LoginField.PASSWORD, 'errada2')));
    await waitFor(() => expect(result.current.formError).toBeNull());
  });

  it('ignora campos desconhecidos', () => {
    const { result } = setup();
    act(() => result.current.handleChange(changeEvent('outro', 'x')));
    expect(result.current.values).toEqual({ email: '', password: '' });
  });
});
