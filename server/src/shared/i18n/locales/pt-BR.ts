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
  [MessageKey.AUTH_CURRENT_PASSWORD_INVALID]: 'Senha atual incorreta.',
  [MessageKey.AUTH_CHANGE_PASSWORD_INVALID_BODY]: 'Revise os campos de senha antes de continuar.',
  [MessageKey.AUTH_PASSWORD_UPDATED]: 'Senha atualizada com sucesso.',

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
  [MessageKey.PAYMENT_GATEWAY_UNAVAILABLE]:
    'O serviço de pagamentos está indisponível no momento. Tente novamente em alguns instantes.',
  [MessageKey.PAYMENT_METHOD_INVALID]: 'Selecione uma forma de pagamento válida (Pix, Cartão ou Boleto).',
  [MessageKey.PAYMENT_SHIPPING_NAME_REQUIRED]: 'Informe o nome completo do destinatário.',
  [MessageKey.PAYMENT_SHIPPING_CPF_INVALID]: 'Informe um CPF válido com 11 dígitos.',
  [MessageKey.PAYMENT_SHIPPING_CEP_INVALID]: 'Informe um CEP válido com 8 dígitos.',
  [MessageKey.PAYMENT_SHIPPING_STREET_REQUIRED]: 'Informe o endereço (rua/avenida).',
  [MessageKey.PAYMENT_SHIPPING_NUMBER_REQUIRED]: 'Informe o número do endereço.',
  [MessageKey.PAYMENT_SHIPPING_NEIGHBORHOOD_REQUIRED]: 'Informe o bairro.',
  [MessageKey.PAYMENT_SHIPPING_CITY_REQUIRED]: 'Informe a cidade.',
  [MessageKey.PAYMENT_SHIPPING_STATE_INVALID]: 'Informe a UF com 2 letras (ex.: SP).',
  [MessageKey.PAYMENT_CARD_HOLDER_REQUIRED]: 'Informe o nome impresso no cartão.',
  [MessageKey.PAYMENT_CARD_NUMBER_INVALID]: 'Informe um número de cartão válido com 16 dígitos.',
  [MessageKey.PAYMENT_CARD_EXPIRY_INVALID]: 'Informe a validade no formato MM/AA.',
  [MessageKey.PAYMENT_CARD_CVV_INVALID]: 'Informe um CVV válido (3 ou 4 dígitos).',
  [MessageKey.PAYMENT_CHECKOUT_INVALID_BODY]: 'Revise os campos destacados antes de concluir o pagamento.',
  [MessageKey.PAYMENT_TRANSACTION_NOT_FOUND]: 'Transação não encontrada.',
};
