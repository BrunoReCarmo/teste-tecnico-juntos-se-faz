import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { UseViaCepOptions, ViaCepAddress } from '../props';
import { ViaCepQueryKeys } from '../queryKeys';
import { fetchAddressByCep } from './server';

/** React Query hook that automatically resolves a Brazilian CEP via ViaCEP once 8 digits are typed. */
export function useViaCep({ cep }: UseViaCepOptions) {
  const digits = useMemo(() => cep.replace(/\D/g, ''), [cep]);
  const queryKey = useMemo(() => ViaCepQueryKeys.byCep(digits), [digits]);

  return useQuery<ViaCepAddress, Error>({
    queryKey,
    queryFn: ({ signal }) => fetchAddressByCep(digits, signal),
    enabled: digits.length === 8,
    staleTime: 1000 * 60 * 30,
    retry: false,
  });
}
