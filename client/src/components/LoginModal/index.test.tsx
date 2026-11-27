import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { getAccessToken } from '@/api/baseApi';
import StoreHeader from '@/components/StoreHeader';
import AuthProvider from '@/providers/AuthProvider';
import { createWrapper, installFakeLoginServer, LOGIN_SUCCESS, VALID_CREDENTIALS } from '@/test/utils';

describe('Fluxo de loja com LoginModal e AuthProvider', () => {
  it('abre o modal de login, autentica, salva o token, fecha o modal e permite sair', async () => {
    installFakeLoginServer();
    const { Wrapper } = createWrapper();
    const user = userEvent.setup();

    render(
      <Wrapper>
        <AuthProvider>
          <StoreHeader />
        </AuthProvider>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    const dialog = screen.getByRole('dialog', { name: 'Entrar' });
    await user.type(within(dialog).getByLabelText('E-mail'), VALID_CREDENTIALS.email);
    await user.type(within(dialog).getByLabelText('Senha'), VALID_CREDENTIALS.password);
    await user.click(within(dialog).getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(getAccessToken()).toBe(LOGIN_SUCCESS.accessToken);
    expect(screen.getByText('Maria Silva')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Sair' }));

    await waitFor(() => expect(getAccessToken()).toBeNull());
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeTruthy();
  });
});
