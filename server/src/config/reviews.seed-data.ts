export interface ReviewSeedItem {
  readonly id: string;
  readonly productId: string;
  readonly authorName: string;
  readonly rating: number;
  readonly comment: string;
  readonly createdAt: string;
}

export const REVIEWS_SEED_DATA: readonly ReviewSeedItem[] = [
  {
    id: '20000000-0000-4000-8000-000000000001',
    productId: '10000000-0000-4000-8000-000000000001',
    authorName: 'Lucas Mendes',
    rating: 5,
    comment: 'Tela muito brilhante mesmo sob sol forte e o monitoramento de sono é super preciso.',
    createdAt: '2026-10-12T14:30:00.000Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    productId: '10000000-0000-4000-8000-000000000001',
    authorName: 'Camila Rocha',
    rating: 5,
    comment: 'Entrega rápida e acabamento impecável. O gesto de toque duplo quebra muito galho.',
    createdAt: '2026-11-01T18:15:00.000Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000003',
    productId: '10000000-0000-4000-8000-000000000002',
    authorName: 'Rafael Costa',
    rating: 5,
    comment: 'Cancelamento de ruído absurdo para trabalhar no escritório e viajar de avião.',
    createdAt: '2026-10-20T09:45:00.000Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000004',
    productId: '10000000-0000-4000-8000-000000000002',
    authorName: 'Beatriz Almeida',
    rating: 4,
    comment: 'Excelente qualidade de som e encaixe confortável. Estojo USB-C muito prático.',
    createdAt: '2026-11-05T20:10:00.000Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000005',
    productId: '10000000-0000-4000-8000-000000000003',
    authorName: 'Thiago Martins',
    rating: 5,
    comment: 'Áudio de estúdio de verdade. As almofadas são confortáveis mesmo após horas de uso.',
    createdAt: '2026-11-10T11:20:00.000Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000006',
    productId: '10000000-0000-4000-8000-000000000004',
    authorName: 'Fernanda Lima',
    rating: 5,
    comment: 'Compila projetos enormes em segundos sem esquentar. A bateria dura o dia inteiro.',
    createdAt: '2026-11-14T16:00:00.000Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000007',
    productId: '10000000-0000-4000-8000-000000000005',
    authorName: 'Gabriel Souza',
    rating: 5,
    comment: 'Acabamento em titânio deixou o aparelho bem mais leve. Câmera sensacional à noite.',
    createdAt: '2026-11-18T13:05:00.000Z',
  },
];
