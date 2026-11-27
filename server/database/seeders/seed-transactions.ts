import 'dotenv/config';
import { Pool } from 'pg';
import { TRANSACTIONS_SEED_DATA } from '@/config/transactions.seed-data';

const UPSERT_TRANSACTION_SQL = `
  INSERT INTO transactions (id, user_id, external_ref, status, amount_cents, currency, items, created_at)
  VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
  ON CONFLICT (id) DO UPDATE SET
    status = EXCLUDED.status,
    amount_cents = EXCLUDED.amount_cents,
    items = EXCLUDED.items
`;

async function seedTransactions(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error('Defina DATABASE_URL para executar o seeder de transações.');
  }

  const pool = new Pool({ connectionString: databaseUrl });
  try {
    for (const tx of TRANSACTIONS_SEED_DATA) {
      await pool.query(UPSERT_TRANSACTION_SQL, [
        tx.id,
        tx.userId,
        tx.externalRef,
        tx.status,
        tx.amountCents,
        tx.currency,
        JSON.stringify(tx.items),
        tx.createdAt,
      ]);
    }
    console.log(`[seed] ${TRANSACTIONS_SEED_DATA.length} transações inseridas/atualizadas com sucesso.`);
  } finally {
    await pool.end();
  }
}

seedTransactions().catch((error: unknown) => {
  console.error('[seed] falha ao popular transações', error);
  process.exit(1);
});
