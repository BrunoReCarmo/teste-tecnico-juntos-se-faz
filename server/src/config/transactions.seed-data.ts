import type { TransactionModel } from '@/modules/payments/domain/models/payment.model';

export const TRANSACTIONS_SEED_DATA: readonly TransactionModel[] = [
  {
    id: '30000000-0000-4000-8000-000000000001',
    userId: '00000000-0000-4000-8000-000000000001',
    externalRef: 'TX-20261015-001',
    status: 'APPROVED',
    amountCents: 329900,
    currency: 'BRL',
    items: [
      {
        productId: '10000000-0000-4000-8000-000000000001',
        productName: 'APPLE WATCH SERIES 9',
        quantity: 1,
        unitPriceCents: 329900,
      },
    ],
    createdAt: '2026-10-15T15:20:00.000Z',
  },
  {
    id: '30000000-0000-4000-8000-000000000002',
    userId: '00000000-0000-4000-8000-000000000001',
    externalRef: 'TX-20261108-002',
    status: 'APPROVED',
    amountCents: 259800,
    currency: 'BRL',
    items: [
      {
        productId: '10000000-0000-4000-8000-000000000002',
        productName: 'APPLE AIRPODS PRO 2',
        quantity: 1,
        unitPriceCents: 189900,
      },
      {
        productId: '10000000-0000-4000-8000-000000000008',
        productName: 'CAIXA PULSE 360',
        quantity: 1,
        unitPriceCents: 69900,
      },
    ],
    createdAt: '2026-11-08T19:45:00.000Z',
  },
];
