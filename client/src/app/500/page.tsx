'use client';

import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import ErrorFeedback from '@/components/ErrorFeedback';
import Footer from '@/components/Footer';
import StoreSidebar from '@/components/StoreSidebar';
import { HttpStatus, I18nNamespace } from '@/enum';
import styles from '../error-page.module.scss';

export default function InternalServerErrorPage() {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const handleReload = useCallback(() => {
    window.location.reload();
  }, []);

  return (
    <div className={styles.shell}>
      <StoreSidebar />
      <main className={styles.main}>
        <ErrorFeedback
          statusCode={HttpStatus.INTERNAL_SERVER_ERROR}
          title={t('errors.serverErrorTitle')}
          description={t('errors.serverErrorDescription')}
          onRetry={handleReload}
          backHref="/"
          fullPage
        />
        <Footer />
      </main>
    </div>
  );
}
