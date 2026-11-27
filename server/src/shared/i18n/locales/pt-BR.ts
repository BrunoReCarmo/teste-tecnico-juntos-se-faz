import { MessageKey } from '@/shared/i18n/messages.enum';

export const ptBRMessages: Readonly<Record<MessageKey, string>> = {
  // Comuns
  [MessageKey.COMMON_INVALID_DATA]: 'Dados inválidos.',
  [MessageKey.COMMON_INVALID_JSON]: 'Corpo da requisição não é um JSON válido.',
  [MessageKey.COMMON_INTERNAL_ERROR]: 'Erro interno do servidor.',

  // Auth
  [MessageKey.AUTH_EMAIL_REQUIRED]: 'E-mail é obrigatório.',
  [MessageKey.AUTH_EMAIL_INVALID]: 'E-mail inválido.',
  [MessageKey.AUTH_EMAIL_ALREADY_IN_USE]: 'Este e-mail já está cadastrado.',
  [MessageKey.AUTH_NAME_REQUIRED]: 'Nome é obrigatório.',
  [MessageKey.AUTH_NAME_MIN_LENGTH]: 'Nome deve ter pelo menos {{min}} caracteres.',
  [MessageKey.AUTH_PASSWORD_REQUIRED]: 'Senha é obrigatória.',
  [MessageKey.AUTH_PASSWORD_MIN_LENGTH]: 'Senha deve ter pelo menos {{min}} caracteres.',
  [MessageKey.AUTH_PASSWORD_MAX_LENGTH]: 'Senha deve ter no máximo {{max}} caracteres.',
  [MessageKey.AUTH_REGISTER_INVALID_BODY]: 'Dados de cadastro inválidos.',
  [MessageKey.AUTH_INVALID_CREDENTIALS]: 'E-mail ou senha inválidos.',
  [MessageKey.AUTH_USER_INACTIVE]: 'Usuário inativo. Entre em contato com o suporte.',
  [MessageKey.AUTH_INVALID_USER]: 'Usuário inválido: {{reason}}',
  [MessageKey.AUTH_LOGIN_INVALID_BODY]: 'Dados de login inválidos.',
  [MessageKey.AUTH_REQUIRED]: 'Autenticação obrigatória.',
  [MessageKey.AUTH_INVALID_SESSION]: 'Sessão inválida.',
  [MessageKey.AUTH_TOKEN_INVALID]: 'Token inválido ou expirado.',
  [MessageKey.AUTH_TOKEN_FORMAT_INVALID]: 'Formato de token inválido.',
  [MessageKey.AUTH_REFRESH_TOKEN_MISSING]: 'Refresh token ausente.',

  // Produtos e Carrinho
  [MessageKey.PRODUCT_ID_REQUIRED]: 'Produto é obrigatório.',
  [MessageKey.PRODUCT_QUANTITY_NUMBER]: 'Quantidade deve ser um número.',
  [MessageKey.PRODUCT_QUANTITY_INT]: 'Quantidade deve ser um número inteiro.',
  [MessageKey.PRODUCT_QUANTITY_MIN]: 'Quantidade mínima é 1.',
  [MessageKey.PRODUCT_QUANTITY_MAX]: 'Quantidade máxima por item é 99.',
  [MessageKey.PRODUCT_NOT_FOUND]: 'Produto não encontrado.',
  [MessageKey.PRODUCT_OUT_OF_STOCK_ZERO]: 'Produto indisponível no estoque no momento.',
  [MessageKey.PRODUCT_OUT_OF_STOCK_LIMITED]: 'Estoque insuficiente. Disponível: {{available}} unidade(s).',

  // Pagamentos
  [MessageKey.PAYMENT_ITEMS_REQUIRED]: 'Informe ao menos um item para finalizar a compra.',
  [MessageKey.PAYMENT_FAILED]: 'Não foi possível processar o pagamento no momento. Tente novamente.',
};
