export const ChangePasswordQueryKeys = {
  all: ['auth', 'password'] as const,
  update: () => [...ChangePasswordQueryKeys.all, 'update'] as const,
};
