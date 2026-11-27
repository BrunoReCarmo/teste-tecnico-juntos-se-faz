import type { AxiosAdapter } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { AuthEndpoint, ClientErrorCode, HttpStatus, ServerErrorCode } from '@/enum';
import {
  createAxiosHttpError,
  createAxiosNetworkError,
  createAxiosResponse,
  createFakeHttpClient,
} from '@/test/utils';
import { ApiError, baseApi, getAccessToken, isApiErrorBody, isRecord, setAccessToken } from '.';

const BASE_URL = 'http://api.test';

interface SampleResponse {
  readonly ok: boolean;
}

function isSampleResponse(value: unknown): value is SampleResponse {
  return isRecord(value) && typeof value.ok === 'boolean';
}

async function captureApiError(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  if (!(error instanceof ApiError)) {
    throw new Error('esperava ApiError');
  }
  return error;
}

describe('baseApi', () => {
  it('executa GET e valida o contrato da resposta', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) =>
      createAxiosResponse(config, HttpStatus.OK, { ok: true }),
    );
    const result = await baseApi.get('/health', {
      baseUrl: BASE_URL,
      client: createFakeHttpClient(adapter),
      validate: isSampleResponse,
    });

    expect(result).toEqual({ ok: true });
    expect(adapter.mock.calls[0][0].method?.toUpperCase()).toBe('GET');
  });

  it('normaliza erro HTTP estruturado em ApiError com details', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) => {
      throw createAxiosHttpError(config, HttpStatus.BAD_REQUEST, {
        error: {
          code: ServerErrorCode.VALIDATION_ERROR,
          message: 'Dados inválidos.',
          details: [{ field: 'email', message: 'E-mail inválido.' }],
        },
      });
    });

    const error = await captureApiError(
      baseApi.post('/any', {}, { client: createFakeHttpClient(adapter), validate: isSampleResponse }),
    );

    expect(error.code).toBe(ServerErrorCode.VALIDATION_ERROR);
    expect(error.status).toBe(HttpStatus.BAD_REQUEST);
    expect(error.details).toEqual([{ field: 'email', message: 'E-mail inválido.' }]);
  });

  it('converte falha de rede em NETWORK_ERROR', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) => {
      throw createAxiosNetworkError(config);
    });

    const error = await captureApiError(
      baseApi.post('/any', {}, { client: createFakeHttpClient(adapter), validate: isSampleResponse }),
    );

    expect(error.code).toBe(ClientErrorCode.NETWORK_ERROR);
    expect(error.status).toBeNull();
  });

  it('converte resposta 200 fora do contrato em UNEXPECTED_RESPONSE', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) =>
      createAxiosResponse(config, HttpStatus.OK, { invalid: 123 }),
    );

    const error = await captureApiError(
      baseApi.post('/any', {}, { client: createFakeHttpClient(adapter), validate: isSampleResponse }),
    );

    expect(error.code).toBe(ClientErrorCode.UNEXPECTED_RESPONSE);
    expect(error.status).toBe(HttpStatus.OK);
  });

  it('converte erro com corpo não-JSON em UNEXPECTED_RESPONSE', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) => {
      throw createAxiosHttpError(config, HttpStatus.BAD_GATEWAY, '<html>502</html>');
    });

    const error = await captureApiError(
      baseApi.post('/any', {}, { client: createFakeHttpClient(adapter), validate: isSampleResponse }),
    );

    expect(error.code).toBe(ClientErrorCode.UNEXPECTED_RESPONSE);
    expect(error.status).toBe(HttpStatus.BAD_GATEWAY);
  });

  it('isApiErrorBody valida o formato de erro da API', () => {
    expect(isApiErrorBody({ error: { code: ServerErrorCode.INVALID_CREDENTIALS, message: 'x' } })).toBe(true);
    expect(isApiErrorBody({ error: { code: 'DESCONHECIDO', message: 'x' } })).toBe(false);
    expect(
      isApiErrorBody({ error: { code: ServerErrorCode.VALIDATION_ERROR, message: 'x', details: [{ field: 1 }] } }),
    ).toBe(false);
  });

  it('envia Bearer token salvo e renova automaticamente via /auth/refresh ao receber 401', async () => {
    setAccessToken('expired-token');

    const adapter = vi.fn<AxiosAdapter>(async (config) => {
      if (config.url === AuthEndpoint.REFRESH) {
        return createAxiosResponse(config, HttpStatus.OK, { accessToken: 'fresh-token' });
      }
      const authHeader = config.headers.getAuthorization?.() ?? config.headers['Authorization'];
      if (authHeader === 'Bearer expired-token') {
        throw createAxiosHttpError(config, HttpStatus.UNAUTHORIZED, {
          error: { code: ServerErrorCode.INVALID_TOKEN, message: 'Token expirado.' },
        });
      }
      return createAxiosResponse(config, HttpStatus.OK, { ok: true });
    });

    const result = await baseApi.get('/auth/me', {
      client: createFakeHttpClient(adapter),
      validate: isSampleResponse,
    });

    expect(result).toEqual({ ok: true });
    expect(getAccessToken()).toBe('fresh-token');
    expect(adapter).toHaveBeenCalledTimes(3);
  });
});
