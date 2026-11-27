'use client';

import { useTranslation } from 'react-i18next';
import ErrorFeedback from '@/components/ErrorFeedback';
import Footer from '@/components/Footer';
import StoreSidebar from '@/components/StoreSidebar';
import { HttpStatus, I18nNamespace } from '@/enum';
import styles from './error-page.module.scss';

type RouteErrorProps = {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
};

export default function RouteErrorPage({ reset }: RouteErrorProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  return (
    <div className={styles.shell}>
      <StoreSidebar />
      <main className={styles.main}>
        <ErrorFeedback
          statusCode={HttpStatus.INTERNAL_SERVER_ERROR}
          title={t('errors.serverErrorTitle')}
          description={t('errors.serverErrorDescription')}
          onRetry={reset}
          backHref="/"
          fullPage
        />
        <Footer />
      </main>
    </div>
  );
}
