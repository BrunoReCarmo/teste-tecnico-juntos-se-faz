import axios, {
  type AxiosInstance,
  type CreateAxiosDefaults,
  type InternalAxiosRequestConfig,
} from 'axios';
import { AuthEndpoint, ContentType, HttpStatus, TokenType } from '@/enum';
import { isRecord } from './error';
import { clearAccessToken, getAccessToken, setAccessToken } from './tokenStorage';

export const DEFAULT_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const AUTH_ENDPOINTS_WITHOUT_REFRESH: readonly string[] = [
  AuthEndpoint.LOGIN,
  AuthEndpoint.REFRESH,
  AuthEndpoint.LOGOUT,
];

function extractAccessToken(data: unknown): string | null {
  if (isRecord(data) && typeof data.accessToken === 'string' && data.accessToken.length > 0) {
    return data.accessToken;
  }
  return null;
}

function attachInterceptors(instance: AxiosInstance): AxiosInstance {
  let refreshPromise: Promise<string | null> | null = null;

  instance.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token !== null && !config.headers.has('Authorization')) {
      config.headers.set('Authorization', `${TokenType.BEARER} ${token}`);
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error) || error.response?.status !== HttpStatus.UNAUTHORIZED || !error.config) {
        return Promise.reject(error);
      }

      const originalConfig = error.config as RetryableRequestConfig;
      const requestUrl = originalConfig.url ?? '';

      if (originalConfig._retry || AUTH_ENDPOINTS_WITHOUT_REFRESH.some((path) => requestUrl.endsWith(path))) {
        return Promise.reject(error);
      }

      originalConfig._retry = true;

      if (refreshPromise === null) {
        refreshPromise = instance
          .post<unknown>(AuthEndpoint.REFRESH)
          .then((res) => {
            const nextToken = extractAccessToken(res.data);
            if (nextToken !== null) {
              setAccessToken(nextToken);
              return nextToken;
            }
            clearAccessToken();
            return null;
          })
          .catch(() => {
            clearAccessToken();
            return null;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const nextToken = await refreshPromise;
      if (nextToken === null) {
        return Promise.reject(error);
      }

      originalConfig.headers.set('Authorization', `${TokenType.BEARER} ${nextToken}`);
      return instance.request(originalConfig);
    },
  );

  return instance;
}

export function createHttpClient(config: CreateAxiosDefaults = {}): AxiosInstance {
  const instance = axios.create({
    baseURL: DEFAULT_API_URL,
    withCredentials: true,
    ...config,
    headers: {
      'Content-Type': ContentType.JSON,
      Accept: ContentType.JSON,
      ...config.headers,
    },
  });

  return attachInterceptors(instance);
}

export const httpClient: AxiosInstance = createHttpClient();
