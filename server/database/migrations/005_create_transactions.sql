-- Tabela de histórico de transações de pagamento.
CREATE TABLE IF NOT EXISTS transactions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID         NOT NULL,
  external_ref     VARCHAR(120) NOT NULL,
  status           VARCHAR(24)  NOT NULL,
  amount_cents     INTEGER      NOT NULL CHECK (amount_cents >= 0),
  currency         VARCHAR(8)   NOT NULL DEFAULT 'BRL',
  items            JSONB        NOT NULL DEFAULT '[]'::jsonb,
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS transactions_user_id_idx ON transactions (user_id);
