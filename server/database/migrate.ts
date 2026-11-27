import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';

async function runMigrations(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error('Defina DATABASE_URL no arquivo server/.env antes de rodar as migrations.');
  }

  const migrationsDir = path.resolve(process.cwd(), 'database', 'migrations');
  const files = (await fs.readdir(migrationsDir))
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const pool = new Pool({ connectionString: databaseUrl });

  try {
    for (const file of files) {
      const sql = await fs.readFile(path.join(migrationsDir, file), 'utf-8');
      await pool.query(sql);
      console.log(`[migrate] aplicada: ${file}`);
    }
    console.log(`[migrate] ${files.length} migration(s) executada(s) com sucesso.`);
  } finally {
    await pool.end();
  }
}

runMigrations().catch((error: unknown) => {
  console.error('[migrate] falha ao executar migrations', error);
  process.exit(1);
});
