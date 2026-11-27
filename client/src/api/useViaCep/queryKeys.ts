/** React Query key factory for ViaCEP postal code lookups. */
export const ViaCepQueryKeys = {
  all: ['viacep'] as const,
  byCep: (cepDigits: string) => [...ViaCepQueryKeys.all, cepDigits] as const,
} as const;
