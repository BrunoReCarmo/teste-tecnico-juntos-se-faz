'use cache';

import { cacheLife } from 'next/cache';
import { ProductCategory } from '@/enum';

/** Static SEO summary used as fallback during offline builds when the API server is not running. */
export interface SeoProductSummary {
  readonly slug: string;
  readonly name: string;
  readonly subtitle: string;
  readonly description: string;
  readonly category: ProductCategory;
  readonly imageUrl: string;
  readonly priceCents: number;
}

export const SEO_CATEGORIES: readonly ProductCategory[] = [
  ProductCategory.WEARABLES,
  ProductCategory.AUDIO,
  ProductCategory.COMPUTERS,
  ProductCategory.MOBILE,
  ProductCategory.ACCESSORIES,
];

export const SEO_FALLBACK_PRODUCTS: readonly SeoProductSummary[] = [
  {
    slug: 'apple-watch-series-9',
    name: 'APPLE WATCH SERIES 9',
    subtitle: '45mm • GPS + Cellular',
    description: 'Tela Retina Sempre Ativa ultrabrilhante, chip S9 SiP e monitoramento avançado de saúde.',
    category: ProductCategory.WEARABLES,
    imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
    priceCents: 329900,
  },
  {
    slug: 'apple-airpods-pro-2',
    name: 'APPLE AIRPODS PRO 2',
    subtitle: 'USB-C • Cancelamento Ativo',
    description: 'Cancelamento Ativo de Ruído até 2x superior, Áudio Adaptativo com chip H2 e estojo MagSafe.',
    category: ProductCategory.AUDIO,
    imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80',
    priceCents: 189900,
  },
  {
    slug: 'apple-airpods-max',
    name: 'AIRPODS MAX STUDIO',
    subtitle: 'Over-Ear • Alumínio Anodizado',
    description: 'Drivers dinâmicos de alta fidelidade e cancelamento de ruído de nível de estúdio.',
    category: ProductCategory.AUDIO,
    imageUrl: 'https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?auto=format&fit=crop&w=800&q=80',
    priceCents: 459900,
  },
  {
    slug: 'macbook-pro-16-m3',
    name: 'MACBOOK PRO 16" M3',
    subtitle: '18GB RAM • 512GB SSD',
    description: 'Desempenho extremo com chip Apple M3 Pro, tela Liquid Retina XDR de 120Hz e 22h de bateria.',
    category: ProductCategory.COMPUTERS,
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    priceCents: 1849900,
  },
  {
    slug: 'iphone-15-pro-titanium',
    name: 'IPHONE 15 PRO',
    subtitle: '256GB • Titânio Natural',
    description: 'Estrutura em titânio aeroespacial, chip A17 Pro e sistema de câmeras Pro de 48MP.',
    category: ProductCategory.MOBILE,
    imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
    priceCents: 799900,
  },
  {
    slug: 'ipad-pro-12-9',
    name: 'IPAD PRO 12.9"',
    subtitle: 'M2 • Liquid Retina XDR',
    description: 'Potência de notebook em formato ultrafino com tela ProMotion e suporte ao Apple Pencil.',
    category: ProductCategory.MOBILE,
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80',
    priceCents: 899900,
  },
  {
    slug: 'keychron-mechanical-pro',
    name: 'TECLADO MECÂNICO PRO',
    subtitle: 'Wireless • Switches Táteis',
    description: 'Teclado mecânico hot-swappable Bluetooth 5.1 com chassi em alumínio CNC.',
    category: ProductCategory.ACCESSORIES,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    priceCents: 84900,
  },
  {
    slug: 'pulse-bluetooth-speaker',
    name: 'CAIXA PULSE 360',
    subtitle: 'IP67 • Graves Potentes',
    description: 'Som omnidirecional de 360 graus com proteção IP67 e 16h de bateria.',
    category: ProductCategory.AUDIO,
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
    priceCents: 69900,
  },
];

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333';

/**
 * Cached server-side lookup for product SEO metadata (ISR with `cacheLife('hours')`).
 * Falls back gracefully to static seed metadata if the API server is offline during build.
 */
export async function getProductSeoBySlug(slug: string): Promise<SeoProductSummary | null> {
  cacheLife('hours');

  try {
    const response = await fetch(`${API_URL}/products/${encodeURIComponent(slug)}`);
    if (response.ok) {
      const json: unknown = await response.json();
      if (
        typeof json === 'object' &&
        json !== null &&
        'product' in json &&
        typeof json.product === 'object' &&
        json.product !== null &&
        'name' in json.product &&
        'description' in json.product &&
        'imageUrl' in json.product &&
        'slug' in json.product &&
        'subtitle' in json.product &&
        'category' in json.product &&
        'priceCents' in json.product &&
        typeof json.product.name === 'string' &&
        typeof json.product.description === 'string' &&
        typeof json.product.imageUrl === 'string' &&
        typeof json.product.slug === 'string' &&
        typeof json.product.subtitle === 'string' &&
        typeof json.product.category === 'string' &&
        typeof json.product.priceCents === 'number'
      ) {
        return {
          slug: json.product.slug,
          name: json.product.name,
          subtitle: json.product.subtitle,
          description: json.product.description,
          category: json.product.category as ProductCategory,
          imageUrl: json.product.imageUrl,
          priceCents: json.product.priceCents,
        };
      }
    }
  } catch {
    // Offline build fallback below.
  }

  return SEO_FALLBACK_PRODUCTS.find((item) => item.slug === slug) ?? null;
}
