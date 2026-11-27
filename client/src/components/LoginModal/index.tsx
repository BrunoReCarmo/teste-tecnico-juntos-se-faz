'use client';

import { useTranslation } from 'react-i18next';
import LoginForm from '@/components/LoginForm';
import Modal from '@/components/Modal';
import { I18nNamespace } from '@/enum';
import type { LoginModalProps } from './props';
import styles from './styles.module.scss';

export default function LoginModal({ isOpen, onClose, onSuccess, apiBaseUrl }: LoginModalProps) {
  const { t } = useTranslation(I18nNamespace.AUTH);

  return (
    <Modal isOpen={isOpen} onClose={onClose} ariaLabel={t('login.title')}>
      <div className={styles.wrapper}>
        <LoginForm apiBaseUrl={apiBaseUrl} onSuccess={onSuccess} />
      </div>
    </Modal>
  );
}
