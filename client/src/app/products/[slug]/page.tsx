'use client';

import { useParams } from 'next/navigation';
import { Suspense, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProductDetail } from '@/api/useProducts';
import Breadcrumb from '@/components/Breadcrumb';
import type { BreadcrumbItem } from '@/components/Breadcrumb/props';
import ErrorFeedback from '@/components/ErrorFeedback';
import Footer from '@/components/Footer';
import { ProductDetailSkeleton } from '@/components/Skeleton';
import StoreSidebar from '@/components/StoreSidebar';
import { PRODUCT_GALLERY_ANGLES } from '@/constants';
import { HttpStatus, I18nNamespace } from '@/enum';
import { useCart } from '@/hooks/useCart';
import { formatPrice } from '@/utils/formatPrice';
import styles from './page.module.scss';

function ProductDetailContent() {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const params = useParams<{ slug: string }>();
  const slug = typeof params.slug === 'string' ? params.slug : '';

  const [quantity, setQuantity] = useState(1);
  const [activeThumb, setActiveThumb] = useState(0);

  const { data, isLoading, isError, error, refetch } = useProductDetail(slug);
  const { addItem, openCart, validatingProductId } = useCart();

  const subtotalCents = useMemo(
    () => (data !== undefined ? data.product.priceCents * quantity : 0),
    [data, quantity],
  );

  const installmentValue = useMemo(
    () => (data !== undefined ? formatPrice(Math.ceil(data.product.priceCents / 12)) : ''),
    [data],
  );

  const handleDecrement = useCallback(() => {
    setQuantity((current) => Math.max(1, current - 1));
  }, []);

  const handleIncrement = useCallback(() => {
    setQuantity((current) => Math.min(99, current + 1));
  }, []);

  const handleAddToCart = useCallback(async () => {
    if (data === undefined) {
      return;
    }
    await addItem(data.product, quantity);
  }, [addItem, data, quantity]);

  const handleBuyNow = useCallback(async () => {
    if (data === undefined) {
      return;
    }
    const added = await addItem(data.product, quantity);
    if (added) {
      openCart();
    }
  }, [addItem, data, openCart, quantity]);

  const isAdding = data !== undefined && validatingProductId === data.product.id;

  const breadcrumbItems = useMemo<readonly BreadcrumbItem[]>(() => {
    const items: BreadcrumbItem[] = [{ label: t('footer.storeLink'), href: '/' }];
    if (data !== undefined) {
      items.push({ label: t('store.categoriesTitle'), href: '/categories' });
      items.push({
        label: t(`store.categories.${data.product.category}`),
        href: `/categories/${data.product.category}`,
      });
      items.push({ label: data.product.name });
    }
    return items;
  }, [data, t]);

  const productJsonLd = useMemo(() => {
    if (data === undefined) {
      return null;
    }
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: data.product.name,
      image: [data.product.imageUrl],
      description: data.product.description,
      sku: data.product.slug,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BRL',
        price: (data.product.priceCents / 100).toFixed(2),
        availability:
          data.product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: data.product.rating.toFixed(1),
        reviewCount: Math.max(1, data.reviews.length),
      },
      review: data.reviews.map((review) => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: review.authorName },
        reviewRating: { '@type': 'Rating', ratingValue: review.rating },
        reviewBody: review.comment,
        datePublished: review.createdAt,
      })),
    });
  }, [data]);

  return (
    <div className={styles.shell}>
      <StoreSidebar />

      <div className={styles.contentColumn}>
        <main className={styles.scrollArea}>
          <div className={styles.container}>
            <Breadcrumb items={breadcrumbItems} />

            {isLoading ? (
              <ProductDetailSkeleton />
            ) : isError || data === undefined ? (
              <ErrorFeedback
                statusCode={error?.status ?? HttpStatus.NOT_FOUND}
                title={t('store.productNotFound')}
                description={error?.message ?? t('errors.notFoundDescription')}
                onRetry={() => void refetch()}
                backHref="/"
              />
            ) : (
              <>
                <section className={styles.productGrid}>
                  <div className={styles.gallery}>
                    <div className={styles.mainImageBox}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.product.imageUrl}
                        alt={data.product.name}
                        className={styles.mainImage}
                        style={PRODUCT_GALLERY_ANGLES[activeThumb]?.style}
                      />
                    </div>

                    <div className={styles.thumbs}>
                      {PRODUCT_GALLERY_ANGLES.map((angle, index) => (
                        <button
                          key={angle.id}
                          type="button"
                          className={[styles.thumbButton, activeThumb === index ? styles.thumbActive : '']
                            .filter(Boolean)
                            .join(' ')}
                          onClick={() => setActiveThumb(index)}
                          aria-label={`${data.product.name} ${index + 1}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={data.product.imageUrl}
                            alt=""
                            className={styles.thumbImage}
                            style={angle.style}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={styles.details}>
                    <div className={styles.headerBlock}>
                      <h1 className={styles.title}>{data.product.name}</h1>
                      <div className={styles.metaRow}>
                        <span>{t(`store.categories.${data.product.category}`)}</span>
                        <span>•</span>
                        <span>{data.product.subtitle}</span>
                        <span>•</span>
                        <span className={styles.ratingStar}>★ {data.product.rating.toFixed(1)}</span>
                        <span>{t('store.reviewsCount', { count: data.reviews.length })}</span>
                      </div>
                    </div>

                    <div className={styles.priceBlock}>
                      <strong className={styles.price}>{formatPrice(data.product.priceCents)}</strong>
                      <span className={styles.installments}>
                        {t('store.installments', { value: installmentValue })}
                      </span>
                    </div>

                    <div className={styles.controlsRow}>
                      <div className={styles.controlGroup}>
                        <span className={styles.controlLabel}>{t('store.quantityLabel')}</span>
                        <div className={styles.stepper}>
                          <button
                            type="button"
                            className={styles.stepperBtn}
                            aria-label={t('cart.decreaseAriaLabel')}
                            disabled={quantity <= 1}
                            onClick={handleDecrement}
                          >
                            −
                          </button>
                          <span className={styles.stepperValue}>{quantity}</span>
                          <button
                            type="button"
                            className={styles.stepperBtn}
                            aria-label={t('cart.increaseAriaLabel')}
                            onClick={handleIncrement}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className={styles.sectionBlock}>
                      <h2 className={styles.sectionHeading}>{t('store.descriptionTitle')}</h2>
                      <p className={styles.description}>{data.product.description}</p>
                    </div>

                    <div className={styles.sectionBlock}>
                      <h2 className={styles.sectionHeading}>{t('store.featuresTitle')}</h2>
                      <ul className={styles.featuresList}>
                        <li>{data.product.subtitle}</li>
                        {data.product.highlights.map((item) => (
                          <li key={item.label}>{item.label}</li>
                        ))}
                      </ul>
                    </div>

                    <div className={styles.sectionBlock}>
                      <h2 className={styles.sectionHeading}>{t('store.availabilityTitle')}</h2>
                      <p
                        className={[
                          styles.availability,
                          data.product.stock === 0 ? styles.availabilityOut : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {data.product.stock === 0
                          ? t('store.outOfStock')
                          : t('store.inStockShipping', { count: data.product.stock })}
                      </p>
                    </div>
                  </div>
                </section>

                <section className={styles.reviewsSection}>
                  <h2 className={styles.reviewsTitle}>{t('store.reviewsTitle')}</h2>
                  {data.reviews.length === 0 ? (
                    <p className={styles.stateBox}>{t('store.reviewsEmpty')}</p>
                  ) : (
                    <div className={styles.reviewsGrid}>
                      {data.reviews.map((review) => (
                        <article key={review.id} className={styles.reviewCard}>
                          <div className={styles.reviewHeader}>
                            <span className={styles.author}>{review.authorName}</span>
                            <span className={styles.stars}>{'★'.repeat(review.rating)}</span>
                          </div>
                          <p className={styles.comment}>{review.comment}</p>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            <Footer />
            {productJsonLd !== null && (
              <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productJsonLd }} />
            )}
          </div>
        </main>

        {data !== undefined && (
          <div className={styles.bottomBar}>
            <div className={styles.bottomBarInner}>
              <div className={styles.bottomLeft}>
                <div className={styles.stepper}>
                  <button
                    type="button"
                    className={styles.stepperBtn}
                    aria-label={t('cart.decreaseAriaLabel')}
                    disabled={quantity <= 1}
                    onClick={handleDecrement}
                  >
                    −
                  </button>
                  <span className={styles.stepperValue}>{quantity}</span>
                  <button
                    type="button"
                    className={styles.stepperBtn}
                    aria-label={t('cart.increaseAriaLabel')}
                    onClick={handleIncrement}
                  >
                    +
                  </button>
                </div>

                <div className={styles.subtotalGroup}>
                  <span className={styles.subtotalLabel}>{t('store.subtotalLabel')}</span>
                  <strong className={styles.subtotalValue}>{formatPrice(subtotalCents)}</strong>
                </div>
              </div>

              <div className={styles.bottomActions}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  disabled={isAdding}
                  onClick={() => void handleAddToCart()}
                >
                  {isAdding ? t('store.addingToCart') : t('store.addToCart')}
                </button>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  disabled={isAdding}
                  onClick={() => void handleBuyNow()}
                >
                  {t('store.buyNow')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={null}>
      <ProductDetailContent />
    </Suspense>
  );
}
