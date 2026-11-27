/** React Query key factory for user registration mutations. */
export const RegisterQueryKeys = {
  all: ['auth'] as const,
  register: () => [...RegisterQueryKeys.all, 'register'] as const,
} as const;
