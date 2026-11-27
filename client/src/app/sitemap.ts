import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

const FEATURED_PRODUCT_SLUGS = [
  'apple-watch-series-9',
  'apple-airpods-pro-2',
  'apple-airpods-max',
  'macbook-pro-16-m3',
  'iphone-15-pro-titanium',
  'ipad-pro-12-9',
  'keychron-mechanical-pro',
  'pulse-bluetooth-speaker',
] as const;

const FEATURED_CATEGORIES = ['wearables', 'audio', 'computers', 'mobile', 'accessories'] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/categories`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...FEATURED_CATEGORIES.map((category) => ({
      url: `${SITE_URL}/categories/${category}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
    ...FEATURED_PRODUCT_SLUGS.map((slug) => ({
      url: `${SITE_URL}/products/${slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
