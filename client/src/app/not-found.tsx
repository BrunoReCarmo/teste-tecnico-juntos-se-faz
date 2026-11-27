'use client';

import { useTranslation } from 'react-i18next';
import ErrorFeedback from '@/components/ErrorFeedback';
import Footer from '@/components/Footer';
import StoreSidebar from '@/components/StoreSidebar';
import { HttpStatus, I18nNamespace } from '@/enum';
import styles from './error-page.module.scss';

export default function NotFoundPage() {
  const { t } = useTranslation(I18nNamespace.COMMON);

  return (
    <div className={styles.shell}>
      <StoreSidebar />
      <main className={styles.main}>
        <ErrorFeedback
          statusCode={HttpStatus.NOT_FOUND}
          title={t('errors.notFoundTitle')}
          description={t('errors.notFoundDescription')}
          backHref="/"
          fullPage
        />
        <Footer />
      </main>
    </div>
  );
}
