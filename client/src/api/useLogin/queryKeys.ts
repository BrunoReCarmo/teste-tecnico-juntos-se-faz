export const LoginQueryKeys = {
  all: ['auth'] as const,
  login: () => [...LoginQueryKeys.all, 'login'] as const,
  session: () => [...LoginQueryKeys.all, 'session'] as const,
} as const;
