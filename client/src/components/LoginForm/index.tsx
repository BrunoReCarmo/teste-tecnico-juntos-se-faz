'use client';

import { useTranslation } from 'react-i18next';
import Button from '@/components/Button';
import TextField from '@/components/TextField';
import { I18nNamespace, LoginField } from '@/enum';
import { useLoginForm } from '@/hooks/useLoginForm';
import type { LoginFormProps } from './props';
import styles from './styles.module.scss';

export default function LoginForm(props: LoginFormProps) {
  const { t } = useTranslation(I18nNamespace.AUTH);
  const { values, errors, formError, isPending, isSuccess, user, handleChange, handleSubmit } = useLoginForm(props);

  if (isSuccess && user !== null) {
    return (
      <section className={styles.card} aria-live="polite">
        <h1 className={styles.title}>{t('login.welcome', { name: user.name })}</h1>
        <p className={styles.success} role="status">
          {t('login.success')}
        </p>
      </section>
    );
  }

  return (
    <section className={styles.card}>
      <h1 className={styles.title}>{t('login.title')}</h1>
      <p className={styles.subtitle}>{t('login.subtitle')}</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate aria-label={t('login.formAriaLabel')}>
        <TextField
          id="login-email"
          name={LoginField.EMAIL}
          type="email"
          label={t('login.fields.email')}
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          disabled={isPending}
        />
        <TextField
          id="login-password"
          name={LoginField.PASSWORD}
          type="password"
          label={t('login.fields.password')}
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          disabled={isPending}
        />

        {formError !== null && (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        )}

        <Button type="submit" loading={isPending} loadingLabel={t('login.submitting')}>
          {t('login.submit')}
        </Button>
      </form>
    </section>
  );
}
