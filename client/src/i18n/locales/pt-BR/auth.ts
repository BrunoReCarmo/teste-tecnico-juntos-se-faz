export const authPtBR = {
  login: {
    title: 'Entrar',
    subtitle: 'Acesse sua conta para continuar.',
    formAriaLabel: 'Formulário de login',
    fields: {
      email: 'E-mail',
      password: 'Senha',
    },
    submit: 'Entrar',
    submitting: 'Entrando...',
    welcome: 'Bem-vindo(a), {{name}}!',
    success: 'Login realizado com sucesso.',
  },
  validation: {
    emailRequired: 'E-mail é obrigatório.',
    emailInvalid: 'E-mail inválido.',
    passwordRequired: 'Senha é obrigatória.',
  },
  notifications: {
    loginSuccessTitle: 'Login realizado com sucesso',
    loginSuccessSubtitle: 'Bem-vindo(a), {{name}}!',
    loginErrorTitle: 'Não foi possível entrar',
    logoutTitle: 'Você saiu da sua conta.',
  },
} as const;
