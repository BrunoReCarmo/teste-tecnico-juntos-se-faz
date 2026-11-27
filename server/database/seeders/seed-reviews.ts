import 'dotenv/config';
import { Pool } from 'pg';
import { REVIEWS_SEED_DATA } from '@/config/reviews.seed-data';

const UPSERT_REVIEW_SQL = `
  INSERT INTO product_reviews (id, product_id, author_name, rating, comment, created_at)
  VALUES ($1, $2, $3, $4, $5, $6)
  ON CONFLICT (id) DO UPDATE SET
    author_name = EXCLUDED.author_name,
    rating = EXCLUDED.rating,
    comment = EXCLUDED.comment
`;

async function seedReviews(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error('Defina DATABASE_URL para executar o seeder de avaliações.');
  }

  const pool = new Pool({ connectionString: databaseUrl });
  try {
    for (const review of REVIEWS_SEED_DATA) {
      await pool.query(UPSERT_REVIEW_SQL, [
        review.id,
        review.productId,
        review.authorName,
        review.rating,
        review.comment,
        review.createdAt,
      ]);
    }
    console.log(`[seed] ${REVIEWS_SEED_DATA.length} avaliações inseridas/atualizadas com sucesso.`);
  } finally {
    await pool.end();
  }
}

seedReviews().catch((error: unknown) => {
  console.error('[seed] falha ao popular avaliações', error);
  process.exit(1);
});
