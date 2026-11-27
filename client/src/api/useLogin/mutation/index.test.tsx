import { useLogin } from '.';
import { httpClient, type ApiError } from '@/api/baseApi';
import { LoginQueryKeys } from '../queryKeys';
import { describe, expect, it, vi } from 'vitest';
import type { AxiosAdapter, AxiosResponse } from 'axios';
import type { LoginResponse } from '../types';
import { act, renderHook, waitFor } from '@testing-library/react';
import { ClientErrorCode, HttpStatus, ServerErrorCode } from '@/enum';
import {
  createAxiosNetworkError,
  createAxiosResponse,
  createWrapper,
  installFakeLoginServer,
  LOGIN_SUCCESS,
  VALID_CREDENTIALS,
} from '@/test/utils';

describe('useLogin (mutation React Query)', () => {
  it('sucesso: normaliza payload, salva sessão no cache e chama onSuccess', async () => {
    const adapter = installFakeLoginServer();
    const onSuccess = vi.fn<(data: LoginResponse) => void>();
    const { Wrapper, queryClient } = createWrapper();

    const { result } = renderHook(() => useLogin({ baseUrl: 'http://api.test', onSuccess }), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ email: '  MARIA@Example.com ', password: VALID_CREDENTIALS.password });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(LOGIN_SUCCESS);
    expect(adapter.mock.calls[0][0].data).toBe(JSON.stringify(VALID_CREDENTIALS));
    expect(queryClient.getQueryData(LoginQueryKeys.session())).toEqual(LOGIN_SUCCESS);
    expect(onSuccess).toHaveBeenCalledWith(LOGIN_SUCCESS);
  });

  it('expõe estado pendente durante a requisição', async () => {
    let resolveAdapter: (response: AxiosResponse<LoginResponse>) => void = () => undefined;
    let capturedConfig: Parameters<AxiosAdapter>[0] | null = null;

    httpClient.defaults.adapter = vi.fn<AxiosAdapter>(
      (config) =>
        new Promise<AxiosResponse<LoginResponse>>((resolve) => {
          capturedConfig = config;
          resolveAdapter = resolve;
        }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useLogin(), { wrapper: Wrapper });

    act(() => result.current.mutate(VALID_CREDENTIALS));
    await waitFor(() => expect(result.current.isPending).toBe(true));

    if (capturedConfig === null) {
      throw new Error('config não capturada');
    }
    resolveAdapter(createAxiosResponse(capturedConfig, HttpStatus.OK, LOGIN_SUCCESS));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it('erro: senha inválida resulta em LoginApiError tipado e não grava sessão', async () => {
    installFakeLoginServer();
    const onError = vi.fn<(error: ApiError) => void>();
    const { Wrapper, queryClient } = createWrapper();

    const { result } = renderHook(() => useLogin({ onError }), { wrapper: Wrapper });

    act(() => result.current.mutate({ ...VALID_CREDENTIALS, password: 'errada' }));

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error?.code).toBe(ServerErrorCode.INVALID_CREDENTIALS);
    expect(result.current.fieldErrors).toEqual({});
    expect(onError).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryData(LoginQueryKeys.session())).toBeUndefined();
  });

  it('erro de validação: mapeia details para fieldErrors', async () => {
    installFakeLoginServer();
    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useLogin(), { wrapper: Wrapper });

    act(() => result.current.mutate({ email: '', password: '' }));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.code).toBe(ServerErrorCode.VALIDATION_ERROR);
    expect(result.current.fieldErrors).toEqual({ email: 'E-mail inválido.' });
  });

  it('erro de rede: NETWORK_ERROR sem retry', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) => {
      throw createAxiosNetworkError(config);
    });
    httpClient.defaults.adapter = adapter;

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useLogin(), { wrapper: Wrapper });

    act(() => result.current.mutate(VALID_CREDENTIALS));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.code).toBe(ClientErrorCode.NETWORK_ERROR);
    expect(adapter).toHaveBeenCalledTimes(1);
  });
});
