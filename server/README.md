# Juntos se Faz — Back-end (`server/`)

API REST em **Node.js 24**, **Express 5** e **TypeScript** estruturada em **Arquitetura Hexagonal (Ports & Adapters)**, com autenticação JWT + rotação de refresh token em cookie `HttpOnly`, cache de leitura, compressão HTTP, fila assíncrona orientada a eventos para pagamentos e integração resiliente (**Primary → Fallback**) com **Juntos Se Faz** e **Pagsmile**.

> Para instruções completas do monorepo, Docker Compose e documentação de IA, consulte o [README.md raiz](../README.md).

---

## Estrutura de Pastas

```text
server/
├── database/
│   ├── migrations/      # SQL versionado 001–006 (users, refresh_tokens, products, reviews, transactions)
│   ├── seeders/         # Seeders idempotentes (products, reviews, transactions)
│   └── migrate.ts       # CLI de execução das migrations
├── mocks/               # users.example.json (versionado) e users.json (ignorado pelo Git)
├── src/
│   ├── config/          # Carregamento seguro de .env e catálogos de seed
│   ├── modules/
│   │   ├── auth/        # Login, registro, refresh, logout, /me e troca de senha (PATCH /auth/password)
│   │   ├── products/    # Catálogo paginado com cache, detalhe + avaliações e validação de estoque
│   │   └── payments/    # Checkout assíncrono (202), fila FIFO, EventBus e gateways Primary → Fallback
│   └── shared/          # Enums globais, i18n (pt-BR), EventBus, cache em memória, apiError e errorHandler
└── tests/               # Testes unitários e de integração (Vitest + Supertest — 51 testes)
```

---

## Configuração Rápida

1. Copie `.env.example` para `.env` e preencha suas credenciais (nunca versione `.env`):
   ```bash
   cp .env.example .env
   ```
2. Quando `DATABASE_URL` é omitida, o servidor sobe automaticamente com repositórios em memória. Quando `DATABASE_URL` está configurada, utiliza **PostgreSQL 16**.

---

## Scripts

```bash
yarn install        # Instala dependências
yarn dev            # Servidor de desenvolvimento em http://localhost:3333
yarn migrate        # Aplica todas as migrations SQL no PostgreSQL
yarn seed:all       # Executa todos os seeders idempotentes
yarn db:setup       # Roda migrations + seeders em sequência
yarn typecheck      # Verificação TypeScript (tsc --noEmit)
yarn test           # Suíte Vitest + Supertest (51 testes)
yarn build          # Compila TypeScript + resolve path aliases (@/*)
yarn start          # Executa dist/server.js em produção
```
