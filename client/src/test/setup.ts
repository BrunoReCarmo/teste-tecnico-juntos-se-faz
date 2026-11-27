import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { clearAccessToken, httpClient } from '@/api/baseApi';
import '@/i18n';

const originalAdapter = httpClient.defaults.adapter;

afterEach(() => {
  cleanup();
  clearAccessToken();
  httpClient.defaults.adapter = originalAdapter;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
