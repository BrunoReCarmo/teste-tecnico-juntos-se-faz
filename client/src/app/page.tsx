'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProducts, type Product } from '@/api/useProducts';
import CategoryGrid from '@/components/CategoryGrid';
import ErrorFeedback from '@/components/ErrorFeedback';
import Footer from '@/components/Footer';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import ProductDetailPanel from '@/components/ProductDetailPanel';
import { ProductCardSkeletonGrid } from '@/components/Skeleton';
import StoreSeoSection from '@/components/StoreSeoSection';
import StoreSidebar from '@/components/StoreSidebar';
import { CATALOG_PAGE_SIZE, CATEGORY_LIST } from '@/constants';
import { I18nNamespace, ProductCategory } from '@/enum';
import { useCart } from '@/hooks/useCart';
import styles from './page.module.scss';

function parseCategoryParam(raw: string | null): ProductCategory {
  if (raw !== null && (CATEGORY_LIST as readonly string[]).includes(raw)) {
    return raw as ProductCategory;
  }
  return ProductCategory.ALL;
}

function HomeContent() {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const router = useRouter();
  const searchParams = useSearchParams();

  const category = useMemo(() => parseCategoryParam(searchParams.get('category')), [searchParams]);
  const [page, setPage] = useState(1);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useProducts({ category, page, limit: CATALOG_PAGE_SIZE });
  const { addItem, validatingProductId } = useCart();

  const products = useMemo<readonly Product[]>(() => data?.products ?? [], [data]);

  const selectedProduct = useMemo<Product | null>(() => {
    if (products.length === 0) {
      return null;
    }
    return products.find((item) => item.id === selectedProductId) ?? products[0];
  }, [products, selectedProductId]);

  const handleResetFilters = useCallback(() => {
    router.replace('/', { scroll: false });
  }, [router]);

  const handleSelectProduct = useCallback((product: Product) => {
    setSelectedProductId(product.id);
    setIsMobileDetailOpen(true);
  }, []);

  const handleCloseMobileDetail = useCallback(() => {
    setIsMobileDetailOpen(false);
  }, []);

  const handleAddToCart = useCallback(
    (product: Product) => {
      void addItem(product, 1);
    },
    [addItem],
  );

  return (
    <div className={styles.shell}>
      <StoreSidebar onResetFilters={handleResetFilters} />

      <main className={styles.main}>
        <div>
          <h1 className={styles.heroTitle}>
            {t('store.heroLine1')}
            <br />
            <span className={styles.highlight}>{t('store.heroHighlight')}</span>
            <br />
            {t('store.heroLine3')}
          </h1>
        </div>

        <CategoryGrid activeCategory={category} />

        <section className={styles.productsSection} aria-label={t('store.productsSectionTitle')}>
          <div className={styles.productsHeader}>
            <h2 className={styles.productsTitle}>{t('store.productsSectionTitle')}</h2>
            {!isLoading && !isError && (
              <span className={styles.productsCount}>
                {t('store.productsCount', { count: data?.pagination?.total ?? products.length })}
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
            />
          ) : products.length === 0 ? (
            <p className={styles.stateMessage}>{t('store.emptyCatalog')}</p>
          ) : (
            <>
              <div className={styles.grid}>
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isSelected={selectedProduct?.id === product.id}
                    isAdding={validatingProductId === product.id}
                    onSelect={handleSelectProduct}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
              <Pagination
                page={data?.pagination?.page ?? page}
                totalPages={data?.pagination?.totalPages ?? 1}
                onPageChange={setPage}
              />
            </>
          )}
        </section>

        <section className={styles.trending}>
          <span className={styles.trendingTag}>{t('store.trendingTag')}</span>
          <p className={styles.trendingText}>{t('store.trendingDescription')}</p>
          <button type="button" className={styles.exploreButton} onClick={handleResetFilters}>
            {t('store.exploreCta')}
          </button>
        </section>

        <StoreSeoSection />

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

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}
