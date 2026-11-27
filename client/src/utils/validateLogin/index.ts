import type { LoginFieldErrors } from '@/api/useLogin/mutation/props';
import type { LoginRequest } from '@/api/useLogin/props';
import { I18nNamespace } from '@/enum';
import i18n from '@/i18n';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validação client-side do formulário de login (espelha as regras do server). */
export function validateLogin(values: LoginRequest): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  const email = values.email.trim();

  if (email.length === 0) {
    errors.email = i18n.t('validation.emailRequired', { ns: I18nNamespace.AUTH });
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = i18n.t('validation.emailInvalid', { ns: I18nNamespace.AUTH });
  }
  if (values.password.length === 0) {
    errors.password = i18n.t('validation.passwordRequired', { ns: I18nNamespace.AUTH });
  }

  return errors;
}

export function hasErrors(errors: LoginFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
