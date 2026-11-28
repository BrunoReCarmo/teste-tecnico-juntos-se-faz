'use client';

import { useParams } from 'next/navigation';
import { Suspense, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProducts, type Product } from '@/api/useProducts';
import Breadcrumb from '@/components/Breadcrumb';
import type { BreadcrumbItem } from '@/components/Breadcrumb/props';
import CategoryGrid from '@/components/CategoryGrid';
import ErrorFeedback from '@/components/ErrorFeedback';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import ProductDetailPanel from '@/components/ProductDetailPanel';
import { ProductCardSkeletonGrid } from '@/components/Skeleton';
import StoreSidebar from '@/components/StoreSidebar';
import { VALID_CATEGORIES } from '@/constants';
import { I18nNamespace, ProductCategory } from '@/enum';
import { useCart } from '@/hooks/useCart';
import styles from '../page.module.scss';

function CategoryDetailContent() {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const params = useParams<{ category: string }>();
  const rawCategory = typeof params.category === 'string' ? params.category : ProductCategory.ALL;
  const activeCategory: ProductCategory = VALID_CATEGORIES.includes(rawCategory)
    ? (rawCategory as ProductCategory)
    : ProductCategory.ALL;

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false);
  const { data, isLoading, isError, error, refetch } = useProducts({ category: activeCategory });
  const { addItem, validatingProductId, recentlyAddedProductId } = useCart();

  const products = useMemo<readonly Product[]>(() => data?.products ?? [], [data]);
  const selectedProduct = useMemo<Product | null>(
    () => (products.length === 0 ? null : products.find((p) => p.id === selectedProductId) ?? products[0]),
    [products, selectedProductId],
  );

  const handleSelectProduct = useCallback((product: Product) => {
    setSelectedProductId(product.id);
    setIsMobileDetailOpen(true);
  }, []);
  const handleCloseMobileDetail = useCallback(() => setIsMobileDetailOpen(false), []);
  const handleAddToCart = useCallback((product: Product) => void addItem(product, 1), [addItem]);

  const breadcrumbItems = useMemo<readonly BreadcrumbItem[]>(
    () => [
      { label: t('footer.storeLink'), href: '/' },
      { label: t('store.categoriesTitle'), href: '/categories' },
      { label: t(`store.categories.${activeCategory}`) },
    ],
    [activeCategory, t],
  );

  return (
    <div className={styles.shell}>
      <StoreSidebar />

      <main className={styles.main}>
        <Breadcrumb items={breadcrumbItems} />

        <div className={styles.header}>
          <h1 className={styles.title}>{t(`store.categories.${activeCategory}`)}</h1>
          <p className={styles.subtitle}>{t('store.productsCount', { count: products.length })}</p>
        </div>

        <CategoryGrid activeCategory={activeCategory} />

        <section
          className={styles.productsSection}
          aria-label={t(`store.categories.${activeCategory}`)}
        >
          <div className={styles.productsHeader}>
            <h2 className={styles.productsTitle}>{t('store.productsSectionTitle')}</h2>
            {!isLoading && !isError && (
              <span className={styles.productsCount}>
                {t('store.productsCount', { count: products.length })}
              </span>
            )}
          </div>

          {isLoading ? (
            <ProductCardSkeletonGrid count={6} />
          ) : isError ? (
            <ErrorFeedback
              statusCode={error?.status}
              title={t('store.loadError')}
              description={error?.message}
              onRetry={() => void refetch()}
              backHref="/"
            />
          ) : products.length === 0 ? (
            <p className={styles.stateMessage}>{t('store.emptyCatalog')}</p>
          ) : (
            <div className={styles.grid}>
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isSelected={selectedProduct?.id === product.id}
                  isAdding={validatingProductId === product.id}
                  isJustAdded={recentlyAddedProductId === product.id}
                  onSelect={handleSelectProduct}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </section>

        <Footer />
      </main>

      <ProductDetailPanel
        product={selectedProduct}
        isAdding={selectedProduct !== null && validatingProductId === selectedProduct.id}
        onAddToCart={handleAddToCart}
        isMobileOpen={isMobileDetailOpen}
        onClose={handleCloseMobileDetail}
      />
    </div>
  );
}

export default function CategoryDetailPage() {
  return (
    <Suspense fallback={null}>
      <CategoryDetailContent />
    </Suspense>
  );
}
