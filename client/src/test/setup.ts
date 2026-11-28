import { cleanup } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { afterEach, vi } from 'vitest';
import { clearAccessToken, httpClient } from '@/api/baseApi';
import '@/i18n';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useParams: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}));

const MOTION_PROPS = new Set([
  'initial',
  'animate',
  'exit',
  'transition',
  'layout',
  'whileHover',
  'whileTap',
  'variants',
]);

function createMotionMock(tag: string) {
  return function MotionElement(props: Record<string, unknown> & { children?: ReactNode }) {
    const domProps: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(props)) {
      if (!MOTION_PROPS.has(key)) {
        domProps[key] = value;
      }
    }
    return createElement(tag, domProps, props.children);
  };
}

vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: { children?: ReactNode }) => children ?? null,
  motion: new Proxy(
    {},
    {
      get: (_target, prop) => createMotionMock(String(prop)),
    },
  ),
}));

const originalAdapter = httpClient.defaults.adapter;

afterEach(() => {
  cleanup();
  clearAccessToken();
  httpClient.defaults.adapter = originalAdapter;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
