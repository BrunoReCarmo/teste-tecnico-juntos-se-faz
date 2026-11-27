import type { RegisterFieldErrors } from '@/api/useRegister/mutation/props';
import type { RegisterRequest } from '@/api/useRegister/props';
import { I18nNamespace } from '@/enum';
import i18n from '@/i18n';
import { EMAIL_PATTERN } from '@/utils/validateLogin';

/** Client-side validator for the registration form (mirrors server rules). */
export function validateRegister(values: RegisterRequest): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();

  if (name.length === 0) {
    errors.name = i18n.t('validation.nameRequired', { ns: I18nNamespace.AUTH });
  } else if (name.length < 2) {
    errors.name = i18n.t('validation.nameMinLength', { ns: I18nNamespace.AUTH });
  }

  if (email.length === 0) {
    errors.email = i18n.t('validation.emailRequired', { ns: I18nNamespace.AUTH });
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = i18n.t('validation.emailInvalid', { ns: I18nNamespace.AUTH });
  }

  if (values.password.length === 0) {
    errors.password = i18n.t('validation.passwordRequired', { ns: I18nNamespace.AUTH });
  } else if (values.password.length < 6) {
    errors.password = i18n.t('validation.passwordMinLength', { ns: I18nNamespace.AUTH });
  }

  return errors;
}

export function hasRegisterErrors(errors: RegisterFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
