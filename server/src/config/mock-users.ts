import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { User } from '@/modules/auth/domain/entities/user.entity';
import type { PasswordHasher } from '@/modules/auth/domain/ports/password-hasher.port';

const mockUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  password: z.string().min(1),
  isActive: z.boolean().default(true),
});

const mockUsersFileSchema = z.array(mockUserSchema);

export const DEFAULT_MOCK_USERS_PATH = path.resolve(process.cwd(), 'mocks', 'users.json');

function isFileNotFoundError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT';
}

export async function loadMockUsers(
  hasher: PasswordHasher,
  filePath: string = DEFAULT_MOCK_USERS_PATH,
): Promise<User[]> {
  let rawContent: string;
  try {
    rawContent = await fs.readFile(filePath, 'utf-8');
  } catch (error: unknown) {
    if (isFileNotFoundError(error)) {
      console.warn(
        `[server] Arquivo de mock não encontrado em ${filePath}. Copie mocks/users.example.json para mocks/users.json.`,
      );
      return [];
    }
    throw error;
  }

  const parsedJson: unknown = JSON.parse(rawContent);
  const mockUsers = mockUsersFileSchema.parse(parsedJson);

  return Promise.all(
    mockUsers.map(async (item) =>
      User.restore({
        id: item.id,
        name: item.name,
        email: item.email,
        passwordHash: await hasher.hash(item.password),
        isActive: item.isActive,
        createdAt: new Date(),
      }),
    ),
  );
}
