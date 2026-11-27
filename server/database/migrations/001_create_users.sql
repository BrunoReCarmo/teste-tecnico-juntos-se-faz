-- Tabela consumida por PostgresUserRepository.
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(254) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- E-mails são armazenados normalizados (trim + lowercase) pelo domínio.
CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email);
