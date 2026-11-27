import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { httpClient } from '@/api/baseApi';
import '@/i18n';

const originalAdapter = httpClient.defaults.adapter;

afterEach(() => {
  cleanup();
  httpClient.defaults.adapter = originalAdapter;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
