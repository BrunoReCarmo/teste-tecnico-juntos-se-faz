import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { ApiError } from '@/api/baseApi';
import { I18nNamespace, TransactionStatus } from '@/enum';
import { useNotificationService } from '@/hooks/useNotificationService';
import i18n from '@/i18n';
import { TransactionQueryKeys } from '../queryKeys';
import type { CheckoutRequest, CheckoutResponse, TransactionsListResponse } from '../props';
import { fetchTransactionById, fetchTransactions, postCheckout } from './server';

/** React Query hook to fetch the authenticated user's paginated transaction history. */
export function useTransactions(enabled = true, page = 1, limit = 5, baseUrl?: string) {
  const queryKey = useMemo(() => TransactionQueryKeys.list(page, limit), [page, limit]);

  return useQuery<TransactionsListResponse, ApiError>({
    queryKey,
    queryFn: ({ signal }) => fetchTransactions(page, limit, { baseUrl, signal }),
    enabled,
  });
}

/** Polls a queued transaction every second until the async worker transitions it out of `PENDING`. */
export function useTransactionStatus(transactionId: string | null, baseUrl?: string) {
  const queryKey = useMemo(
    () => TransactionQueryKeys.detail(transactionId ?? ''),
    [transactionId],
  );

  return useQuery<CheckoutResponse, ApiError>({
    queryKey,
    queryFn: ({ signal }) => fetchTransactionById(transactionId ?? '', { baseUrl, signal }),
    enabled: transactionId !== null && transactionId.length > 0,
    refetchInterval: (query) => {
      const status = query.state.data?.transaction.status;
      return status === undefined || status === TransactionStatus.PENDING ? 800 : false;
    },
  });
}

/** React Query mutation hook to enqueue checkout and invalidate transaction history. */
export function useCheckout(baseUrl?: string) {
  const queryClient = useQueryClient();
  const notifications = useNotificationService();

  const mutation = useMutation<CheckoutResponse, ApiError, CheckoutRequest>({
    mutationKey: TransactionQueryKeys.checkout(),
    mutationFn: (payload) => postCheckout(payload, { baseUrl }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TransactionQueryKeys.all });
      notifications.success({
        title: i18n.t('checkout.queuedTitle', { ns: I18nNamespace.COMMON }),
        subtitle: i18n.t('checkout.queuedSubtitle', { ns: I18nNamespace.COMMON }),
      });
    },
    onError: (error) => {
      notifications.error({
        title: i18n.t('checkout.errorTitle', { ns: I18nNamespace.COMMON }),
        subtitle: error.message,
      });
    },
  });

  const fieldErrors = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const detail of mutation.error?.details ?? []) {
      if (map[detail.field] === undefined) {
        map[detail.field] = detail.message;
      }
    }
    return map;
  }, [mutation.error]);

  return { ...mutation, fieldErrors };
}
