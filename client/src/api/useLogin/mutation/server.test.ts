import { describe, expect, it } from 'vitest';
import { ApiError } from '@/api/baseApi';
import { AuthEndpoint, ContentType, HttpStatus, ServerErrorCode } from '@/enum';
import {
  createFakeHttpClient,
  createFakeLoginAdapter,
  LOGIN_SUCCESS,
  VALID_CREDENTIALS,
} from '@/test/utils';
import { isLoginResponse, postLogin } from './server';

const BASE_URL = 'http://api.test';

async function captureError(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  if (!(error instanceof ApiError)) {
    throw new Error('esperava ApiError');
  }
  return error;
}

describe('postLogin (camada HTTP via baseApi)', () => {
  it('envia POST JSON para /auth/login e retorna a resposta tipada', async () => {
    const adapter = createFakeLoginAdapter();
    const client = createFakeHttpClient(adapter);

    const result = await postLogin(VALID_CREDENTIALS, { baseUrl: BASE_URL, client });

    expect(result).toEqual(LOGIN_SUCCESS);
    expect(adapter).toHaveBeenCalledTimes(1);
    const [config] = adapter.mock.calls[0];
    expect(config.baseURL).toBe(BASE_URL);
    expect(config.url).toBe(AuthEndpoint.LOGIN);
    expect(config.method?.toUpperCase()).toBe('POST');
    expect(config.headers['Content-Type']).toBe(ContentType.JSON);
    expect(config.data).toBe(JSON.stringify(VALID_CREDENTIALS));
  });

  it('propaga ApiError INVALID_CREDENTIALS em 401', async () => {
    const error = await captureError(
      postLogin(
        { ...VALID_CREDENTIALS, password: 'errada' },
        { baseUrl: BASE_URL, client: createFakeHttpClient() },
      ),
    );

    expect(error.code).toBe(ServerErrorCode.INVALID_CREDENTIALS);
    expect(error.status).toBe(HttpStatus.UNAUTHORIZED);
    expect(error.message).toBe('E-mail ou senha inválidos.');
  });

  it('valida o contrato em isLoginResponse', () => {
    expect(isLoginResponse(LOGIN_SUCCESS)).toBe(true);
    expect(isLoginResponse({ ...LOGIN_SUCCESS, tokenType: 'Basic' })).toBe(false);
    expect(isLoginResponse(null)).toBe(false);
  });
});
