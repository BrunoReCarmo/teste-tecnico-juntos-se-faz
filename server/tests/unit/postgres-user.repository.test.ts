import { describe, expect, it } from 'vitest';
import {
  FIND_USER_BY_EMAIL_SQL,
  PostgresUserRepository,
  type UserRow,
} from '@/modules/auth/adapters/out/persistence/postgres-user.repository';
import type { SqlClient, SqlQueryResult, SqlRow } from '@/modules/auth/adapters/out/persistence/sql-client';
import { Email } from '@/modules/auth/domain/value-objects/email';

/** SqlClient fake: registra as queries e devolve linhas pré-definidas (sem banco real). */
class FakeSqlClient implements SqlClient {
  readonly calls: Array<{ text: string; values: readonly unknown[] | undefined }> = [];

  constructor(private readonly rows: SqlRow[]) {}

  async query<TRow extends SqlRow>(text: string, values?: readonly unknown[]): Promise<SqlQueryResult<TRow>> {
    this.calls.push({ text, values });
    return { rows: this.rows as TRow[] };
  }
}

const row: UserRow = {
  id: '7b0c5c1e-0000-4000-8000-000000000001',
  name: 'Maria Silva',
  email: 'maria@example.com',
  password_hash: '$2b$10$abcdefghijklmnopqrstuv',
  is_active: true,
  created_at: new Date('2026-01-01T00:00:00.000Z'),
};

describe('PostgresUserRepository', () => {
  it('consulta com query parametrizada e mapeia a linha para a entidade', async () => {
    const sql = new FakeSqlClient([row]);
    const user = await new PostgresUserRepository(sql).findByEmail(Email.create('Maria@Example.com'));

    expect(sql.calls).toEqual([{ text: FIND_USER_BY_EMAIL_SQL, values: ['maria@example.com'] }]);
    expect(user?.id).toBe(row.id);
    expect(user?.passwordHash).toBe(row.password_hash);
    expect(user?.canAuthenticate()).toBe(true);
  });

  it('retorna null quando não encontra o usuário', async () => {
    const user = await new PostgresUserRepository(new FakeSqlClient([])).findByEmail(Email.create('x@y.com'));
    expect(user).toBeNull();
  });
});
