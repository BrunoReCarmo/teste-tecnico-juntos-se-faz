'use client';

import { useTranslation } from 'react-i18next';
import Button from '@/components/Button';
import TextField from '@/components/TextField';
import { I18nNamespace, RegisterField } from '@/enum';
import { useRegisterForm } from '@/hooks/useRegisterForm';
import type { RegisterFormProps } from './props';
import styles from './styles.module.scss';

export default function RegisterForm(props: RegisterFormProps) {
  const { t } = useTranslation(I18nNamespace.AUTH);
  const { values, errors, formError, isPending, handleChange, handleSubmit } = useRegisterForm(props);

  return (
    <section className={styles.card}>
      <h1 className={styles.title}>{t('register.title')}</h1>
      <p className={styles.subtitle}>{t('register.subtitle')}</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate aria-label={t('register.formAriaLabel')}>
        <TextField
          id="register-name"
          name={RegisterField.NAME}
          type="text"
          label={t('register.fields.name')}
          autoComplete="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          disabled={isPending}
        />
        <TextField
          id="register-email"
          name={RegisterField.EMAIL}
          type="email"
          label={t('register.fields.email')}
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          disabled={isPending}
        />
        <TextField
          id="register-password"
          name={RegisterField.PASSWORD}
          type="password"
          label={t('register.fields.password')}
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          disabled={isPending}
        />
        <TextField
          id="register-confirm-password"
          name={RegisterField.CONFIRM_PASSWORD}
          type="password"
          label={t('register.fields.confirmPassword')}
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          disabled={isPending}
        />

        {formError !== null && (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        )}

        <Button type="submit" loading={isPending} loadingLabel={t('register.submitting')}>
          {t('register.submit')}
        </Button>
      </form>
    </section>
  );
}
