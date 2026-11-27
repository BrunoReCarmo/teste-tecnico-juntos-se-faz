'use client';

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Breadcrumb from '@/components/Breadcrumb';
import type { BreadcrumbItem } from '@/components/Breadcrumb/props';
import CategoryGrid from '@/components/CategoryGrid';
import Footer from '@/components/Footer';
import StoreSidebar from '@/components/StoreSidebar';
import { I18nNamespace } from '@/enum';
import styles from './page.module.scss';

export default function CategoriesPage() {
  const { t } = useTranslation(I18nNamespace.COMMON);

  const breadcrumbItems = useMemo<readonly BreadcrumbItem[]>(
    () => [{ label: t('footer.storeLink'), href: '/' }, { label: t('store.categoriesTitle') }],
    [t],
  );

  return (
    <div className={styles.shell}>
      <StoreSidebar />

      <main className={styles.main}>
        <Breadcrumb items={breadcrumbItems} />

        <div className={styles.header}>
          <h1 className={styles.title}>{t('store.categoriesTitle')}</h1>
          <p className={styles.subtitle}>{t('store.categoriesSubtitle')}</p>
        </div>

        <CategoryGrid showAllLink={false} />

        <Footer />
      </main>
    </div>
  );
}
