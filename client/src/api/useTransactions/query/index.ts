import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { ApiError } from '@/api/baseApi';
import { I18nNamespace } from '@/enum';
import { useNotificationService } from '@/hooks/useNotificationService';
import i18n from '@/i18n';
import { TransactionQueryKeys } from '../queryKeys';
import type { CheckoutRequest, CheckoutResponse, TransactionsListResponse } from '../props';
import { fetchTransactions, postCheckout } from './server';

/** React Query hook to fetch the authenticated user's transaction history. */
export function useTransactions(enabled = true, baseUrl?: string) {
  const queryKey = useMemo(() => TransactionQueryKeys.list(), []);

  return useQuery<TransactionsListResponse, ApiError>({
    queryKey,
    queryFn: ({ signal }) => fetchTransactions({ baseUrl, signal }),
    enabled,
  });
}

/** React Query mutation hook to submit checkout and refresh the transaction history cache. */
export function useCheckout(baseUrl?: string) {
  const queryClient = useQueryClient();
  const notifications = useNotificationService();

  return useMutation<CheckoutResponse, ApiError, CheckoutRequest>({
    mutationKey: TransactionQueryKeys.checkout(),
    mutationFn: (payload) => postCheckout(payload, { baseUrl }),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: TransactionQueryKeys.all });
      notifications.success({
        title: i18n.t('checkout.successTitle', { ns: I18nNamespace.COMMON }),
        subtitle: i18n.t('checkout.successSubtitle', {
          ns: I18nNamespace.COMMON,
          ref: data.transaction.externalRef,
        }),
      });
    },
    onError: (error) => {
      notifications.error({
        title: i18n.t('checkout.errorTitle', { ns: I18nNamespace.COMMON }),
        subtitle: error.message,
      });
    },
  });
}
