-- Tabela de produtos da loja (consumida por PostgresProductRepository).
CREATE TABLE IF NOT EXISTS products (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        VARCHAR(120)   NOT NULL,
  name        VARCHAR(160)   NOT NULL,
  subtitle    VARCHAR(160)   NOT NULL,
  category    VARCHAR(40)    NOT NULL,
  description TEXT           NOT NULL,
  price_cents INTEGER        NOT NULL CHECK (price_cents >= 0),
  rating      NUMERIC(2, 1)  NOT NULL DEFAULT 5.0 CHECK (rating >= 0 AND rating <= 5),
  stock       INTEGER        NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url   TEXT           NOT NULL,
  highlights  JSONB          NOT NULL DEFAULT '[]'::jsonb,
  is_active   BOOLEAN        NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS products_slug_unique ON products (slug);
CREATE INDEX IF NOT EXISTS products_category_idx ON products (category);
