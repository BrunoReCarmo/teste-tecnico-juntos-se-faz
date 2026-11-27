import axios, { type AxiosInstance, type CreateAxiosDefaults } from 'axios';
import { ContentType } from '@/enum';

export const DEFAULT_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333';

export function createHttpClient(config: CreateAxiosDefaults = {}): AxiosInstance {
  return axios.create({
    baseURL: DEFAULT_API_URL,
    ...config,
    headers: {
      'Content-Type': ContentType.JSON,
      Accept: ContentType.JSON,
      ...config.headers,
    },
  });
}

export const httpClient: AxiosInstance = createHttpClient();
