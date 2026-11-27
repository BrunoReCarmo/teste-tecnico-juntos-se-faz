import 'dotenv/config';
import { Pool } from 'pg';
import { PRODUCTS_SEED_DATA } from '@/config/products.seed-data';

const UPSERT_PRODUCT_SQL = `
  INSERT INTO products (
    id, slug, name, subtitle, category, description,
    price_cents, rating, stock, image_url, highlights, is_active
  )
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12)
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    subtitle = EXCLUDED.subtitle,
    category = EXCLUDED.category,
    description = EXCLUDED.description,
    price_cents = EXCLUDED.price_cents,
    rating = EXCLUDED.rating,
    stock = EXCLUDED.stock,
    image_url = EXCLUDED.image_url,
    highlights = EXCLUDED.highlights,
    is_active = EXCLUDED.is_active
`;

async function seedProducts(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error('Defina DATABASE_URL para executar o seeder de produtos.');
  }

  const pool = new Pool({ connectionString: databaseUrl });

  try {
    for (const product of PRODUCTS_SEED_DATA) {
      await pool.query(UPSERT_PRODUCT_SQL, [
        product.id,
        product.slug,
        product.name,
        product.subtitle,
        product.category,
        product.description,
        product.priceCents,
        product.rating,
        product.stock,
        product.imageUrl,
        JSON.stringify(product.highlights),
        product.isActive,
      ]);
    }
    console.log(`[seed] ${PRODUCTS_SEED_DATA.length} produtos inseridos/atualizados com sucesso.`);
  } finally {
    await pool.end();
  }
}

seedProducts().catch((error: unknown) => {
  console.error('[seed] falha ao popular produtos', error);
  process.exit(1);
});
