/** React Query key factory for user transactions and checkout mutations. */
export const TransactionQueryKeys = {
  all: ['transactions'] as const,
  list: () => [...TransactionQueryKeys.all, 'list'] as const,
  checkout: () => [...TransactionQueryKeys.all, 'checkout'] as const,
} as const;
