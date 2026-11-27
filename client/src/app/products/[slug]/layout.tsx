import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { commonPtBR } from '@/i18n/locales/pt-BR/common';
import { getProductSeoBySlug, SEO_FALLBACK_PRODUCTS } from '@/lib/seo-catalog';

/** Prerenders featured product detail routes at build time (SSG + ISR on demand for new slugs). */
export function generateStaticParams(): Array<{ slug: string }> {
  return SEO_FALLBACK_PRODUCTS.map((product) => ({ slug: product.slug }));
}

/** Generates per-product SEO metadata, canonical URL, and rich Open Graph / Twitter product preview. */
export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ readonly slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductSeoBySlug(slug);

  if (product === null) {
    return {
      title: commonPtBR.store.productNotFound,
      robots: { index: false, follow: false },
    };
  }

  return {
    title: product.name,
    description: product.description,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      url: `/products/${product.slug}`,
      siteName: commonPtBR.store.brand,
      title: `${product.name} — ${product.subtitle}`,
      description: product.description,
      images: [
        {
          url: product.imageUrl,
          width: 800,
          height: 600,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} | ${commonPtBR.store.brand}`,
      description: product.description,
      images: [product.imageUrl],
    },
  };
}

export default function ProductDetailLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
