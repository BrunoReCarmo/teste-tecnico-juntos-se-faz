import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { NotificationType } from '@/enum';
import { createWrapper, installFakeLoginServer, VALID_CREDENTIALS } from '@/test/utils';
import LoginForm from '.';

function renderForm() {
  const adapter = installFakeLoginServer();
  const { Wrapper } = createWrapper();
  const user = userEvent.setup();
  render(<LoginForm apiBaseUrl="http://api.test" />, { wrapper: Wrapper });
  return { adapter, user };
}

describe('<LoginForm />', () => {
  it('mostra erros de validação e não chama o server com campos vazios', async () => {
    const { adapter, user } = renderForm();

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getByText('E-mail é obrigatório.')).toBeTruthy();
    expect(screen.getByText('Senha é obrigatória.')).toBeTruthy();
    expect(adapter).not.toHaveBeenCalled();
  });

  it('faz login com sucesso, mostra o usuário autenticado e dispara toast de sucesso', async () => {
    const { adapter, user } = renderForm();

    await user.type(screen.getByLabelText('E-mail'), VALID_CREDENTIALS.email);
    await user.type(screen.getByLabelText('Senha'), VALID_CREDENTIALS.password);
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: 'Bem-vindo(a), Maria Silva!' })).toBeTruthy();
    expect(screen.getByText('Login realizado com sucesso.')).toBeTruthy();

    const toastRegion = screen.getByRole('region', { name: 'Notificações' });
    const toast = within(toastRegion).getByText('Login realizado com sucesso').closest('[data-toast-type]');
    expect(toast?.getAttribute('data-toast-type')).toBe(NotificationType.SUCCESS);
    expect(within(toastRegion).getByText('Bem-vindo(a), Maria Silva!')).toBeTruthy();
    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it('exibe mensagem do server, dispara toast de erro e limpa erro do formulário ao editar', async () => {
    const { user } = renderForm();

    await user.type(screen.getByLabelText('E-mail'), VALID_CREDENTIALS.email);
    await user.type(screen.getByLabelText('Senha'), 'SenhaErrada');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    const form = screen.getByRole('form', { name: 'Formulário de login' });
    const formAlert = await within(form).findByRole('alert');
    expect(formAlert.textContent).toBe('E-mail ou senha inválidos.');

    const toastRegion = screen.getByRole('region', { name: 'Notificações' });
    const toast = within(toastRegion).getByText('Não foi possível entrar').closest('[data-toast-type]');
    expect(toast?.getAttribute('data-toast-type')).toBe(NotificationType.ERROR);
    expect(within(toastRegion).getByText('E-mail ou senha inválidos.')).toBeTruthy();

    // Ao editar novamente, o erro do formulário é limpo.
    await user.type(screen.getByLabelText('Senha'), '1');
    await waitFor(() => expect(within(form).queryByRole('alert')).toBeNull());
  });
});
