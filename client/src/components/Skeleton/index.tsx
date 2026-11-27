import type {
  ProductCardSkeletonGridProps,
  SkeletonProps,
  TransactionSkeletonListProps,
} from './props';
import styles from './styles.module.scss';

export default function Skeleton({ width = '100%', height = '16px', radius, className }: SkeletonProps) {
  return (
    <span
      className={[styles.skeleton, className ?? ''].filter(Boolean).join(' ')}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

/** Placeholder grid matching `<ProductCard />` dimensions while catalog queries load. */
export function ProductCardSkeletonGrid({ count = 6 }: ProductCardSkeletonGridProps) {
  return (
    <div className={styles.productGrid} role="status" aria-busy="true" aria-label="Carregando produtos">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className={styles.productCard}>
          <Skeleton height="168px" radius="14px" />
          <Skeleton width="72%" height="18px" />
          <Skeleton width="50%" height="14px" />
          <div className={styles.cardFooter}>
            <Skeleton width="42%" height="20px" />
            <Skeleton width="36px" height="36px" radius="999px" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Placeholder layout matching `/products/[slug]` gallery and specifications. */
export function ProductDetailSkeleton() {
  return (
    <div className={styles.detailGrid} role="status" aria-busy="true" aria-label="Carregando produto">
      <div className={styles.detailGallery}>
        <Skeleton height="360px" radius="20px" />
        <div className={styles.detailThumbs}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} height="76px" radius="12px" />
          ))}
        </div>
      </div>
      <div className={styles.detailInfo}>
        <Skeleton width="35%" height="14px" />
        <Skeleton width="82%" height="34px" />
        <Skeleton width="60%" height="18px" />
        <Skeleton width="44%" height="30px" />
        <Skeleton height="84px" radius="14px" />
        <Skeleton height="48px" radius="12px" />
      </div>
    </div>
  );
}

/** Placeholder list matching `/account` transaction history cards. */
export function TransactionSkeletonList({ count = 3 }: TransactionSkeletonListProps) {
  return (
    <div className={styles.txList} role="status" aria-busy="true" aria-label="Carregando transações">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className={styles.txCard}>
          <div className={styles.txTop}>
            <Skeleton width="140px" height="16px" />
            <Skeleton width="88px" height="22px" radius="999px" />
          </div>
          <Skeleton width="68%" height="14px" />
          <Skeleton width="108px" height="18px" />
        </div>
      ))}
    </div>
  );
}
