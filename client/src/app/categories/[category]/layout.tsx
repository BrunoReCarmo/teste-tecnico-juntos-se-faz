import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ProductCategory } from '@/enum';
import { commonPtBR } from '@/i18n/locales/pt-BR/common';
import { SEO_CATEGORIES } from '@/lib/seo-catalog';

const CATEGORY_LABELS: Readonly<Record<ProductCategory, string>> = commonPtBR.store.categories;

/** Prerenders all store category routes at build time (SSG + ISR for future categories). */
export function generateStaticParams(): Array<{ category: string }> {
  return SEO_CATEGORIES.map((category) => ({ category }));
}

/** Generates per-category SEO metadata, canonical URL, and Open Graph tags. */
export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ readonly category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const label =
    category in CATEGORY_LABELS
      ? CATEGORY_LABELS[category as ProductCategory]
      : commonPtBR.store.categoriesTitle;

  const description = `Confira os melhores equipamentos em ${label} na loja ${commonPtBR.store.brand}, com estoque validado em tempo real.`;

  return {
    title: label,
    description,
    alternates: {
      canonical: `/categories/${category}`,
    },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      url: `/categories/${category}`,
      siteName: commonPtBR.store.brand,
      title: `${label} | ${commonPtBR.store.brand}`,
      description,
    },
  };
}

export default function CategoryDetailLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
