/** React Query key factory for user transactions, status polling, and checkout mutations. */
export const TransactionQueryKeys = {
  all: ['transactions'] as const,
  list: (page = 1, limit = 5) => [...TransactionQueryKeys.all, 'list', page, limit] as const,
  detail: (id: string) => [...TransactionQueryKeys.all, 'detail', id] as const,
  checkout: () => [...TransactionQueryKeys.all, 'checkout'] as const,
} as const;
