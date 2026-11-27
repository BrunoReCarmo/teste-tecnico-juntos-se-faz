'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import LoginForm from '@/components/LoginForm';
import Modal from '@/components/Modal';
import RegisterForm from '@/components/RegisterForm';
import { I18nNamespace } from '@/enum';
import type { LoginModalProps } from './props';
import styles from './styles.module.scss';

export default function LoginModal({ isOpen, onClose, onSuccess, apiBaseUrl }: LoginModalProps) {
  const { t } = useTranslation(I18nNamespace.AUTH);
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const handleClose = () => {
    setMode('login');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      ariaLabel={mode === 'login' ? t('login.title') : t('register.title')}
    >
      <div className={styles.wrapper}>
        {mode === 'login' ? (
          <LoginForm apiBaseUrl={apiBaseUrl} onSuccess={onSuccess} />
        ) : (
          <RegisterForm apiBaseUrl={apiBaseUrl} onSuccess={onSuccess} />
        )}

        <button
          type="button"
          className={styles.switcher}
          onClick={() => setMode((current) => (current === 'login' ? 'register' : 'login'))}
        >
          {mode === 'login' ? t('login.switchToRegister') : t('register.switchToLogin')}
        </button>
      </div>
    </Modal>
  );
}
