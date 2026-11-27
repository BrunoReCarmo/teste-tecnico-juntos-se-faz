import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query';
import { useMemo } from 'react';
import { setAccessToken, type ApiError, type ApiFieldError } from '@/api/baseApi';
import { LoginQueryKeys } from '@/api/useLogin';
import { I18nNamespace, RegisterField } from '@/enum';
import { useNotificationService } from '@/hooks/useNotificationService';
import i18n from '@/i18n';
import type { RegisterRequest, RegisterResponse } from '../props';
import { RegisterQueryKeys } from '../queryKeys';
import type { RegisterFieldErrors, UseRegisterOptions, UseRegisterResult } from './props';
import { postRegister } from './server';

export type { RegisterFieldErrors, UseRegisterOptions, UseRegisterResult } from './props';

function normalizeRegisterRequest(payload: RegisterRequest): RegisterRequest {
  return {
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
  };
}

function toFieldErrors(details: readonly ApiFieldError[]): RegisterFieldErrors {
  return details.reduce<RegisterFieldErrors>((acc, { field, message }) => {
    if (
      (field === RegisterField.NAME || field === RegisterField.EMAIL || field === RegisterField.PASSWORD) &&
      acc[field] === undefined
    ) {
      acc[field] = message;
    }
    return acc;
  }, {});
}

/** React Query mutation hook for creating a new user account and starting a session. */
export function useRegister(options: UseRegisterOptions = {}): UseRegisterResult {
  const { baseUrl, onSuccess, onError } = options;
  const queryClient = useQueryClient();
  const notifications = useNotificationService();

  const mutationOptions = useMemo<UseMutationOptions<RegisterResponse, ApiError, RegisterRequest>>(
    () => ({
      mutationKey: RegisterQueryKeys.register(),
      mutationFn: (payload) => postRegister(normalizeRegisterRequest(payload), { baseUrl }),
      onSuccess: (data) => {
        setAccessToken(data.accessToken);
        queryClient.setQueryData<RegisterResponse>(LoginQueryKeys.session(), data);
        notifications.success({
          title: i18n.t('notifications.registerSuccessTitle', { ns: I18nNamespace.AUTH }),
          subtitle: i18n.t('notifications.registerSuccessSubtitle', {
            ns: I18nNamespace.AUTH,
            name: data.user.name,
          }),
        });
        onSuccess?.(data);
      },
      onError: (error) => {
        notifications.error({
          title: i18n.t('notifications.registerErrorTitle', { ns: I18nNamespace.AUTH }),
          subtitle: error.message,
        });
        onError?.(error);
      },
    }),
    [baseUrl, onSuccess, onError, queryClient, notifications],
  );

  const mutation = useMutation(mutationOptions);
  const fieldErrors = useMemo(() => toFieldErrors(mutation.error?.details ?? []), [mutation.error]);

  return { ...mutation, fieldErrors };
}
