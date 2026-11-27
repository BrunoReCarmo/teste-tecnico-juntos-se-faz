import type { ProductCategory, ProductHighlight } from '@/modules/products/domain/models/product.model';

export interface ProductSeedItem {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly subtitle: string;
  readonly category: ProductCategory;
  readonly description: string;
  readonly priceCents: number;
  readonly rating: number;
  readonly stock: number;
  readonly imageUrl: string;
  readonly highlights: readonly ProductHighlight[];
  readonly isActive: boolean;
}

export const PRODUCTS_SEED_DATA: readonly ProductSeedItem[] = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    slug: 'apple-watch-series-9',
    name: 'APPLE WATCH SERIES 9',
    subtitle: '45mm • GPS + Cellular',
    category: 'wearables',
    description:
      'Tela Retina Sempre Ativa ultrabrilhante, chip S9 SiP com gesto de toque duplo, monitoramento avançado de saúde e resistência à água de até 50 metros.',
    priceCents: 329900,
    rating: 4.9,
    stock: 8,
    imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
    highlights: [
      { icon: 'activity', label: 'Monitor de atividade' },
      { icon: 'moon', label: 'Rastreio de sono' },
      { icon: 'alarm', label: 'Alarme inteligente' },
    ],
    isActive: true,
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    slug: 'apple-airpods-pro-2',
    name: 'APPLE AIRPODS PRO 2',
    subtitle: 'USB-C • Cancelamento Ativo',
    category: 'audio',
    description:
      'Cancelamento Ativo de Ruído até 2x superior, Áudio Adaptativo com chip H2, modo Ambiente inteligente e estojo MagSafe resistente a poeira e água.',
    priceCents: 189900,
    rating: 4.8,
    stock: 12,
    imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80',
    highlights: [
      { icon: 'audio', label: 'ANC Adaptativo' },
      { icon: 'battery', label: 'Até 30h de bateria' },
      { icon: 'spark', label: 'Áudio Espacial' },
    ],
    isActive: true,
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    slug: 'apple-airpods-max',
    name: 'AIRPODS MAX STUDIO',
    subtitle: 'Over-Ear • Alumínio Anodizado',
    category: 'audio',
    description:
      'Drivers dinâmicos projetados para alta fidelidade, almofadas em espuma viscoelástica acústica e cancelamento de ruído de nível de estúdio.',
    priceCents: 459900,
    rating: 5.0,
    stock: 2,
    imageUrl: 'https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?auto=format&fit=crop&w=800&q=80',
    highlights: [
      { icon: 'audio', label: 'Som Hi-Fi' },
      { icon: 'battery', label: '20h contínuas' },
      { icon: 'shield', label: 'Alumínio premium' },
    ],
    isActive: true,
  },
  {
    id: '10000000-0000-4000-8000-000000000004',
    slug: 'macbook-pro-16-m3',
    name: 'MACBOOK PRO 16" M3',
    subtitle: '18GB RAM • 512GB SSD',
    category: 'computers',
    description:
      'Desempenho extremo com chip Apple M3 Pro, tela Liquid Retina XDR de 120Hz e até 22 horas de bateria para fluxos profissionais de código e vídeo.',
    priceCents: 1849900,
    rating: 4.9,
    stock: 5,
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    highlights: [
      { icon: 'cpu', label: 'Chip M3 Pro' },
      { icon: 'screen', label: 'Tela XDR 120Hz' },
      { icon: 'battery', label: '22h de bateria' },
    ],
    isActive: true,
  },
  {
    id: '10000000-0000-4000-8000-000000000005',
    slug: 'iphone-15-pro-titanium',
    name: 'IPHONE 15 PRO',
    subtitle: '256GB • Titânio Natural',
    category: 'mobile',
    description:
      'Estrutura em titânio aeroespacial, chip A17 Pro, sistema de câmeras Pro de 48MP com teleobjetiva e porta USB-C de alta velocidade.',
    priceCents: 799900,
    rating: 4.8,
    stock: 6,
    imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
    highlights: [
      { icon: 'cpu', label: 'Chip A17 Pro' },
      { icon: 'camera', label: 'Câmera 48MP' },
      { icon: 'shield', label: 'Titânio grau 5' },
    ],
    isActive: true,
  },
  {
    id: '10000000-0000-4000-8000-000000000006',
    slug: 'ipad-pro-12-9',
    name: 'IPAD PRO 12.9"',
    subtitle: 'M2 • Liquid Retina XDR',
    category: 'mobile',
    description:
      'Potência de notebook em um formato ultrafino com tela ProMotion, suporte ao Apple Pencil de baixa latência e conectividade Wi-Fi 6E.',
    priceCents: 899900,
    rating: 4.7,
    stock: 4,
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80',
    highlights: [
      { icon: 'cpu', label: 'Chip Apple M2' },
      { icon: 'screen', label: 'ProMotion 120Hz' },
      { icon: 'spark', label: 'Apple Pencil' },
    ],
    isActive: true,
  },
  {
    id: '10000000-0000-4000-8000-000000000007',
    slug: 'keychron-mechanical-pro',
    name: 'TECLADO MECÂNICO PRO',
    subtitle: 'Wireless • Switches Táteis',
    category: 'accessories',
    description:
      'Teclado mecânico hot-swappable com conexão Bluetooth 5.1 para até 3 dispositivos, iluminação ajustável e chassi em alumínio CNC.',
    priceCents: 84900,
    rating: 4.6,
    stock: 0,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    highlights: [
      { icon: 'spark', label: 'Hot-Swappable' },
      { icon: 'battery', label: 'Bateria 4000mAh' },
      { icon: 'shield', label: 'Corpo em alumínio' },
    ],
    isActive: true,
  },
  {
    id: '10000000-0000-4000-8000-000000000008',
    slug: 'pulse-bluetooth-speaker',
    name: 'CAIXA PULSE 360',
    subtitle: 'IP67 • Graves Potentes',
    category: 'audio',
    description:
      'Som omnidirecional de 360 graus com radiadores passivos duplos, proteção contra água e poeira IP67 e emparelhamento estéreo.',
    priceCents: 69900,
    rating: 4.5,
    stock: 15,
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
    highlights: [
      { icon: 'audio', label: 'Áudio 360°' },
      { icon: 'shield', label: 'Proteção IP67' },
      { icon: 'battery', label: '16h de som' },
    ],
    isActive: true,
  },
];
