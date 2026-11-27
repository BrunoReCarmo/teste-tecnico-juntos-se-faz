import { httpClient, normalizeApiError, type BaseApiRequestOptions } from '@/api/baseApi';
import { AuthEndpoint } from '@/enum';

export async function postLogout(options: BaseApiRequestOptions = {}): Promise<void> {
  const { baseUrl, headers, signal, client = httpClient } = options;
  try {
    await client.post(AuthEndpoint.LOGOUT, undefined, {
      ...(baseUrl !== undefined ? { baseURL: baseUrl } : {}),
      ...(headers !== undefined ? { headers: { ...headers } } : {}),
      signal,
    });
  } catch (error: unknown) {
    throw normalizeApiError(error);
  }
}
