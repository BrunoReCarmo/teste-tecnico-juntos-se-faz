'use client';

import { useTranslation } from 'react-i18next';
import ErrorFeedback from '@/components/ErrorFeedback';
import Footer from '@/components/Footer';
import StoreSidebar from '@/components/StoreSidebar';
import { HttpStatus, I18nNamespace } from '@/enum';
import styles from '../error-page.module.scss';

export default function BadRequestPage() {
  const { t } = useTranslation(I18nNamespace.COMMON);

  return (
    <div className={styles.shell}>
      <StoreSidebar />
      <main className={styles.main}>
        <ErrorFeedback
          statusCode={HttpStatus.BAD_REQUEST}
          title={t('errors.badRequestTitle')}
          description={t('errors.badRequestDescription')}
          backHref="/"
          fullPage
        />
        <Footer />
      </main>
    </div>
  );
}
