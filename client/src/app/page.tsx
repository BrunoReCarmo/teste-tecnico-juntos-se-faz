'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProducts, type Product } from '@/api/useProducts';
import ProductCard from '@/components/ProductCard';
import ProductDetailPanel from '@/components/ProductDetailPanel';
import StoreSidebar from '@/components/StoreSidebar';
import { I18nNamespace, ProductCategory } from '@/enum';
import { useCart } from '@/hooks/useCart';
import styles from './page.module.scss';

const CATEGORY_LIST: readonly ProductCategory[] = [
  ProductCategory.ALL,
  ProductCategory.WEARABLES,
  ProductCategory.AUDIO,
  ProductCategory.COMPUTERS,
  ProductCategory.MOBILE,
  ProductCategory.ACCESSORIES,
];

export default function Home() {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const [category, setCategory] = useState<ProductCategory>(ProductCategory.ALL);
  const [search, setSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const { data, isLoading, isError } = useProducts({ category, search });
  const { addItem, validatingProductId } = useCart();

  const products = useMemo<readonly Product[]>(() => data?.products ?? [], [data]);

  const selectedProduct = useMemo<Product | null>(() => {
    if (products.length === 0) {
      return null;
    }
    return products.find((item) => item.id === selectedProductId) ?? products[0];
  }, [products, selectedProductId]);

  const handleToggleSearch = useCallback(() => {
    setIsSearchOpen((prev) => {
      if (prev) {
        setSearch('');
      }
      return !prev;
    });
  }, []);

  const handleResetFilters = useCallback(() => {
    setCategory(ProductCategory.ALL);
    setSearch('');
    setIsSearchOpen(false);
  }, []);

  const handleSelectProduct = useCallback((product: Product) => {
    setSelectedProductId(product.id);
  }, []);

  const handleAddToCart = useCallback(
    (product: Product) => {
      void addItem(product, 1);
    },
    [addItem],
  );

  return (
    <div className={styles.shell}>
      <StoreSidebar
        isSearchOpen={isSearchOpen}
        onToggleSearch={handleToggleSearch}
        onResetFilters={handleResetFilters}
      />

      <main className={styles.main}>
        <div>
          <h1 className={styles.heroTitle}>
            {t('store.heroLine1')}
            <br />
            <span className={styles.highlight}>{t('store.heroHighlight')}</span>
            <br />
            {t('store.heroLine3')}
          </h1>

          <div className={styles.toolbar} style={{ marginTop: '1.5rem' }}>
            <div className={styles.categories} role="tablist" aria-label={t('store.brand')}>
              {CATEGORY_LIST.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={category === cat}
                  className={[styles.categoryChip, category === cat ? styles.categoryActive : '']
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setCategory(cat)}
                >
                  {t(`store.categories.${cat}`)}
                </button>
              ))}
            </div>

            {isSearchOpen && (
              <input
                type="search"
                className={styles.searchInput}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('store.searchPlaceholder')}
                aria-label={t('store.searchAriaLabel')}
              />
            )}
          </div>
        </div>

        {isLoading ? (
          <p className={styles.stateMessage}>{t('loading')}</p>
        ) : isError ? (
          <p className={styles.stateMessage} role="alert">
            {t('store.loadError')}
          </p>
        ) : products.length === 0 ? (
          <p className={styles.stateMessage}>{t('store.emptyCatalog')}</p>
        ) : (
          <section className={styles.grid} aria-label={t('store.brand')}>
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
          </section>
        )}

        <section className={styles.trending}>
          <span className={styles.trendingTag}>{t('store.trendingTag')}</span>
          <p className={styles.trendingText}>{t('store.trendingDescription')}</p>
          <button type="button" className={styles.exploreButton} onClick={handleResetFilters}>
            {t('store.exploreCta')}
          </button>
        </section>
      </main>

      <ProductDetailPanel
        product={selectedProduct}
        isAdding={selectedProduct !== null && validatingProductId === selectedProduct.id}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
