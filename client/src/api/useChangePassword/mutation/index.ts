import { useMutation } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { ApiError } from '@/api/baseApi';
import { I18nNamespace } from '@/enum';
import { useNotificationService } from '@/hooks/useNotificationService';
import i18n from '@/i18n';
import type { ChangePasswordRequest, ChangePasswordResponse } from '../props';
import { ChangePasswordQueryKeys } from '../queryKeys';
import { patchChangePassword } from './server';

/** React Query mutation hook to change the authenticated user's password via `PATCH /auth/password`. */
export function useChangePassword(baseUrl?: string) {
  const notifications = useNotificationService();

  const mutation = useMutation<ChangePasswordResponse, ApiError, ChangePasswordRequest>({
    mutationKey: ChangePasswordQueryKeys.update(),
    mutationFn: (payload) => patchChangePassword(payload, { baseUrl }),
    onSuccess: (data) => {
      notifications.success({
        title: i18n.t('account.passwordUpdatedTitle', { ns: I18nNamespace.COMMON }),
        subtitle: data.message,
      });
    },
    onError: (error) => {
      notifications.error({
        title: i18n.t('account.securitySection', { ns: I18nNamespace.COMMON }),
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
