import type { AxiosAdapter } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { ClientErrorCode, HttpStatus, ServerErrorCode } from '@/enum';
import {
  createAxiosHttpError,
  createAxiosNetworkError,
  createAxiosResponse,
  createFakeHttpClient,
} from '@/test/utils';
import { ApiError, baseApi, isApiErrorBody, isRecord } from '.';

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
});
