import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query';
import { useMemo } from 'react';
import { setAccessToken, type ApiError, type ApiFieldError } from '@/api/baseApi';
import { I18nNamespace, LoginField } from '@/enum';
import { useNotificationService } from '@/hooks/useNotificationService';
import i18n from '@/i18n';
import type { LoginRequest, LoginResponse } from '../types';
import { LoginQueryKeys } from '../queryKeys';
import { postLogin } from './server';
import type { LoginFieldErrors, UseLoginOptions, UseLoginResult } from './types';

export type { LoginFieldErrors, UseLoginOptions, UseLoginResult } from './types';

export function normalizeLoginRequest(payload: LoginRequest): LoginRequest {
  return { email: payload.email.trim().toLowerCase(), password: payload.password };
}

function toFieldErrors(details: readonly ApiFieldError[]): LoginFieldErrors {
  return details.reduce<LoginFieldErrors>((acc, { field, message }) => {
    if ((field === LoginField.EMAIL || field === LoginField.PASSWORD) && acc[field] === undefined) {
      acc[field] = message;
    }
    return acc;
  }, {});
}

export function useLogin(options: UseLoginOptions = {}): UseLoginResult {
  const { baseUrl, onSuccess, onError } = options;
  const queryClient = useQueryClient();
  const notifications = useNotificationService();

  // Opções estáveis: só são recriadas quando baseUrl/callbacks mudam.
  const mutationOptions = useMemo<UseMutationOptions<LoginResponse, ApiError, LoginRequest>>(
    () => ({
      mutationKey: LoginQueryKeys.login(),
      mutationFn: (payload) => postLogin(normalizeLoginRequest(payload), { baseUrl }),
      onSuccess: (data) => {
        setAccessToken(data.accessToken);
        queryClient.setQueryData<LoginResponse>(LoginQueryKeys.session(), data);
        notifications.success({
          title: i18n.t('notifications.loginSuccessTitle', { ns: I18nNamespace.AUTH }),
          subtitle: i18n.t('notifications.loginSuccessSubtitle', {
            ns: I18nNamespace.AUTH,
            name: data.user.name,
          }),
        });
        onSuccess?.(data);
      },
      onError: (error) => {
        notifications.error({
          title: i18n.t('notifications.loginErrorTitle', { ns: I18nNamespace.AUTH }),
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
