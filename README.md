# Juntos se Faz — E-commerce Full Stack

Aplicação Full Stack de e-commerce de eletrônicos desenvolvida para o **Desafio Técnico — Desenvolvedor Full Stack Júnior**, construída com **Next.js 16 (App Router)** no front-end e **Express 5 + TypeScript em Arquitetura Hexagonal** no back-end, com integração em arquitetura resiliente (**Primary → Fallback**) aos gateways **Juntos Se Faz** e **Pagsmile**, processamento assíncrono de pagamentos baseado em fila/eventos, persistência em **PostgreSQL 16** e ambiente containerizado com **Docker Compose**.

> **Aplicação hospedada:** Execução local via Docker Compose ou Yarn (link de deploy será adicionado aqui caso a aplicação seja publicada em nuvem).

## Prévia da Aplicação

![Prévia da loja Juntos se Faz — Desktop](./Captura%20de%20tela%202026-11-27%20210755.png)

![Prévia da loja Juntos se Faz — Experiência Mobile e Fluxo de Compra](./Captura%20de%20tela%202026-11-27%20212546.png)

---

## Sumário

1. [Objetivo da Aplicação](#objetivo-da-aplicação)
2. [Tecnologias Utilizadas](#tecnologias-utilizadas)
3. [Principais Funcionalidades](#principais-funcionalidades)
4. [Integração com os Gateways de Pagamento](#integração-com-os-gateways-de-pagamento)
5. [Arquitetura do Projeto](#arquitetura-do-projeto)
6. [Documentação da API](#documentação-da-api)
7. [Configuração das Variáveis de Ambiente](#configuração-das-variáveis-de-ambiente)
8. [Como Executar Localmente](#como-executar-localmente)
9. [Testes Automatizados](#testes-automatizados)
10. [Utilização de Inteligência Artificial](#utilização-de-inteligência-artificial)
11. [Convenções do Projeto](#convenções-do-projeto)

---

## Objetivo da Aplicação

Oferecer uma experiência completa de compra online de eletrônicos — desde a descoberta de produtos por categoria e busca instantânea (`Ctrl+K`), passando pela validação de estoque em tempo real no carrinho e preenchimento automático de endereço via **ViaCEP**, até o checkout com processamento assíncrono via fila de pagamentos e acompanhamento transparente do status e histórico de transações.

---

## Tecnologias Utilizadas

### Front-end (`client/`)
- **Next.js 16.4 (App Router)** + **React 19** + **TypeScript** (tipagem estrita, zero `any`)
- **TanStack React Query** (cache, paginação e polling automático do status de pagamento)
- **Axios** (`baseApi` com interceptor de autenticação e renovação automática via refresh token)
- **Sass (CSS Modules)** + variáveis CSS para **Dark / Light Mode**
- **Framer Motion** (`AnimatePresence` e transições fluidas em carrinho, modais/bottom sheets, toasts, cards e abas)
- **i18next / react-i18next** (textos centralizados em `pt-BR`)
- **ViaCEP** (preenchimento automático de endereço a partir do CEP)
- **Vitest** + **Testing Library** + **Happy DOM**

### Back-end (`server/`)
- **Node.js 24** + **Express 5** + **TypeScript** (Arquitetura Hexagonal / Ports & Adapters)
- **PostgreSQL 16** (`pg`) com migrations SQL versionadas e seeders idempotentes (com fallback em memória para desenvolvimento rápido)
- **Zod** (validação de contratos de entrada com erros detalhados por campo)
- **JWT (`jsonwebtoken`)** + **bcryptjs** + **cookie-parser** (refresh token em cookie `HttpOnly` com rotação e hash SHA-256)
- **compression** (compressão HTTP gzip/deflate para menor latência)
- **Vitest** + **Supertest**

### Infraestrutura
- **Docker** (builds multi-stage em `node:24-alpine` para `server` e `client`)
- **Docker Compose** (`postgres` + `server` + `client`)

---

## Principais Funcionalidades

- **Catálogo de produtos e categorias**: grid responsivo de 3 colunas com paginação, cache de leitura no back-end, cards enriquecidos (avaliação com estrela, descrição limitada a 2 linhas, destaques e parcelamento), página dedicada por categoria (`/categories` e `/categories/[category]`) e página de detalhe do produto (`/products/[slug]`) com galeria, especificações e avaliações de clientes.
- **Busca global (`Ctrl+K` / `⌘K`)**: modal com backdrop blur para localizar produtos e categorias rapidamente.
- **Carrinho com validação de estoque em tempo real**: cada adição/incremento valida disponibilidade diretamente na API (`POST /cart/validate`).
- **Autenticação e segurança**: cadastro (`POST /auth/register`), login (`POST /auth/login`), renovação silenciosa de sessão (`POST /auth/refresh` em cookie `HttpOnly`), logout (`POST /auth/logout`) e alteração real de senha com verificação bcrypt (`PATCH /auth/password`).
- **Checkout completo (estilo Mercado Livre / Shopee)**:
  - Consulta automática de endereço via **ViaCEP** ao digitar os 8 dígitos do CEP (usuário preenche apenas número e complemento).
  - Máscaras e validações em tempo real (CPF, CEP, cartão de crédito, validade e CVV) com exibição clara dos erros por campo.
  - Escolha entre **Pix**, **Cartão de Crédito** (com parcelamento) e **Boleto**.
  - Acompanhamento em tempo real do status da transação (`PENDING` → `APPROVED` / `FAILED`) preservando o carrinho em caso de falha.
- **Central da Conta (`/account`)**: organizada em abas (**Perfil** → **Histórico de Compras** → **Segurança**), com avatar personalizável por cor, histórico paginado com badges diferenciados por status (`Aprovado`, `Pendente`, `Falhou` com motivo, `Reembolsado`) e troca de senha integrada à API.
- **Skeletons, feedback de erro e rotas HTTP**: estados de carregamento com shimmer (`Skeleton`), componente `ErrorFeedback` com código HTTP e botão *Tentar novamente*, além de páginas dedicadas para **400** (`/400`), **404** (`not-found.tsx`) e **500** (`/500`, `error.tsx`, `global-error.tsx`).
- **UX e SEO**: Dark/Light Mode com alto contraste, animações com **Framer Motion** (adição/remoção de itens no carrinho, troca de abas, cards, Toasts com barra de progresso e `<Modal />` unificado com Bottom Sheet no mobile, backdrop blur e trava de scroll), renderização híbrida (**SSG + ISR + PPR + CSR**), Open Graph dinâmico (`opengraph-image.tsx`), `robots.txt`, `sitemap.xml` e dados estruturados **JSON-LD** (`BreadcrumbList`, `Product`, `FAQPage`).

---

## Integração com os Gateways de Pagamento

### Gateways escolhidos
Foram integrados **ambos os gateways indicados no desafio** em uma estratégia de resiliência **Primary → Fallback**, orquestrada pelo `ResilientPaymentGateway` (`server/src/modules/payments/adapters/out/gateways/resilient-payment.gateway.ts`):

1. **Gateway Primário — Juntos Se Faz (Staging)**
   - Documentação consultada: `https://www.juntosefaz.com.br/gateway/docs`
   - Adapter: `server/src/modules/payments/adapters/out/gateways/juntos-se-faz.gateway.ts`
   - Endpoint utilizado: `POST {JUNTOS_SE_FAZ_API_URL}/payments` (Base URL de staging: `https://www.juntosefaz.com.br/gateway/api/v1`)
   - Autenticação: `Authorization: Bearer {JUNTOS_SE_FAZ_API_KEY}`
   - Payload enviado: `amount` (valor decimal positivo em reais), `currency` (`BRL`), `reference`, `customer_id`, `method` (`pix`, `credit_card` ou `boleto`), `description`, `status` e `metadata`.
   - Tratamento de resposta: extrai `id` como referência externa (`externalRef`), mapeia `approved`/`pending` e trata `declined`/`failed` ou erros HTTP (401, 422, 429, 500, 503) como falha para acionar o fallback.

2. **Gateway Secundário (Fallback) — Pagsmile (Sandbox)**
   - Documentação consultada: `https://docs.pagsmile.com`
   - Adapter: `server/src/modules/payments/adapters/out/gateways/pagsmile.gateway.ts`
   - Endpoint utilizado: `POST {PAGSMILE_API_URL}/trade/create` (Base URL sandbox: `https://gateway-test.pagsmile.com`)
   - Autenticação: **HTTP Basic Auth** (`Authorization: Basic Base64(app_id:security_key)`) e `Content-Type: application/json; charset=UTF-8`.
   - Payload enviado: `app_id`, `out_trade_no`, `method` (`PIX`, `CreditCard` ou `Boleto`), `order_amount`, `order_currency`, `subject`, `content`, `timestamp` (UTC `YYYY-MM-DD HH:mm:ss`), `trade_type: "API"` e `buyer_id`.
   - Tratamento de resposta: valida tanto o status HTTP quanto o código de negócio `code === "10000"`, extraindo `trade_no` como `externalRef`.

### Fluxo assíncrono (Event-Driven + Fila) e Segurança
```text
Cliente ──► POST /checkout (valida Zod + estoque em paralelo)
        ──► Salva transação como PENDING no banco
        ──► Enfileira job na InMemoryPaymentQueue + publica evento payment.queued
        ◄── Responde 202 Accepted imediatamente (baixa latência)

Worker  ──► Consome fila FIFO
        ──► ResilientPaymentGateway (timeout 8s por chamada)
              ├─ 1º tenta JuntosSeFazGateway (POST /payments)
              └─ Se falhar, tenta PagsmileGateway (POST /trade/create)
        ──► Atualiza status no banco (APPROVED ou FAILED + failureReason)
        ──► Publica evento payment.approved ou payment.failed

Cliente ──► Faz polling em GET /transactions/:id até sair de PENDING
```

- **Sem aprovações falsas**: se nenhum gateway possuir URL/credenciais configuradas no `server/.env`, o pagamento falha honestamente com `PAYMENT_GATEWAY_UNAVAILABLE` (a menos que `PAYMENT_SANDBOX_MODE=true` seja habilitado explicitamente em ambiente de desenvolvimento — bloqueado automaticamente em `NODE_ENV=production`).
- **Isolamento de credenciais**: URLs, tokens e chaves existem **exclusivamente** no servidor (`server/.env`) e nunca são enviados ao front-end nem expostos em mensagens de erro.

---

## Arquitetura do Projeto

```text
.
├── client/                         # Front-end Next.js 16 + React 19 + TypeScript + Sass
│   ├── src/
│   │   ├── api/                    # baseApi (Axios + refresh), useLogin, useRegister, useChangePassword, useProducts, useTransactions, useViaCep
│   │   ├── app/                    # App Router: /, /categories, /products/[slug], /checkout, /account, /400, /500, not-found, error
│   │   ├── components/             # Componentes isolados (Skeleton, ErrorFeedback, ProductCard, Modal, Toast, etc.)
│   │   ├── constants/              # Constantes estáticas centralizadas (catálogo, checkout, conta)
│   │   ├── entities/               # Modelos de domínio no client (Product, Transaction, User, etc.)
│   │   ├── enum/                   # Enums centralizados (endpoints, métodos de pagamento, status, tema, i18n)
│   │   ├── hooks/                  # Hooks de estado/lógica (useAuth, useCart, useTheme, useNotificationService, etc.)
│   │   ├── i18n/                   # Dicionário tipado pt-BR
│   │   ├── lib/                    # Camada server-side com 'use cache' para SSG/ISR e metadata
│   │   ├── providers/              # Contextos globais (Theme, I18n, Notification, Query, Auth, Cart, Search)
│   │   └── utils/                  # Máscaras e validações (validateCheckout, formatPrice)
│   └── Dockerfile                  # Build multi-stage Node 24 Alpine
├── server/                         # Back-end Express 5 + TypeScript (Arquitetura Hexagonal)
│   ├── database/
│   │   ├── migrations/             # Migrations SQL 001–006 (users, refresh_tokens, products, reviews, transactions)
│   │   ├── seeders/                # Seeders idempotentes
│   │   └── migrate.ts              # Runner CLI de migrations
│   ├── mocks/                      # users.example.json (versionado) e users.json (ignorado pelo Git)
│   ├── src/
│   │   ├── config/                 # Carregamento seguro de env e catálogos de seed
│   │   ├── modules/                # auth/, products/, payments/ (domain, application, adapters/in, adapters/out)
│   │   └── shared/                 # Enums, i18n (pt-BR), event-bus, cache em memória e errorHandler
│   ├── tests/                      # Testes unitários e de integração (Vitest + Supertest)
│   └── Dockerfile                  # Build multi-stage Node 24 Alpine
├── docker-compose.yml              # Orquestração completa: postgres + server + client
├── CONVENTIONS.md                  # Padrões de código e organização do repositório
└── README.md
```

---

## Documentação da API

Base URL local: `http://localhost:3333`

### Saúde e Status
| Método | Rota | Auth | Descrição |
| :--- | :--- | :---: | :--- |
| `GET` | `/health` | Pública | Healthcheck da API (`{ "status": "ok" }`). |
| `GET` | `/store/status` | Opcional | Retorna status da loja e se há usuário autenticado. |

### Autenticação (`/auth`)
| Método | Rota | Auth | Descrição |
| :--- | :--- | :---: | :--- |
| `POST` | `/auth/register` | Pública | Cria conta (`name`, `email`, `password`), retorna `accessToken` e define cookie `HttpOnly` `refresh_token`. |
| `POST` | `/auth/login` | Pública | Autentica usuário (`email`, `password`), retorna `accessToken` + cookie `refresh_token`. |
| `POST` | `/auth/refresh` | Cookie | Rotaciona o `refresh_token` e emite novo `accessToken`. |
| `POST` | `/auth/logout` | Cookie | Revoga o refresh token atual e remove o cookie. |
| `GET` | `/auth/me` | Bearer | Retorna os dados públicos do usuário autenticado. |
| `PATCH` | `/auth/password` | Bearer | Valida a senha atual (`currentPassword`) e atualiza o hash bcrypt para `newPassword`. |

### Produtos e Carrinho
| Método | Rota | Auth | Descrição |
| :--- | :--- | :---: | :--- |
| `GET` | `/products?page=1&limit=12&category=&q=` | Opcional | Lista produtos paginados (com cache de leitura e `Cache-Control`). |
| `GET` | `/products/:idOrSlug` | Opcional | Retorna detalhes do produto e avaliações de clientes. |
| `POST` | `/cart/validate` | Opcional | Valida disponibilidade de estoque para `{ productId, quantity }`. |

### Pagamentos e Transações
| Método | Rota | Auth | Descrição |
| :--- | :--- | :---: | :--- |
| `POST` | `/checkout` | Bearer | Valida itens/entrega/cartão (Zod), cria transação `PENDING`, enfileira pagamento e retorna `202 Accepted`. |
| `GET` | `/transactions?page=1&limit=5` | Bearer | Lista histórico paginado de transações do usuário autenticado. |
| `GET` | `/transactions/:id` | Bearer | Consulta o status atualizado (`PENDING`, `APPROVED`, `FAILED`) e detalhes de uma transação específica. |

---

## Configuração das Variáveis de Ambiente

Copie `server/.env.example` para `server/.env` e preencha as credenciais desejadas (**nunca versione `server/.env`**):

| Variável | Obrigatória | Padrão | Descrição |
| :--- | :---: | :--- | :--- |
| `PORT` | Não | `3333` | Porta HTTP do servidor Express. |
| `NODE_ENV` | Não | `development` | Ambiente (`development`, `test`, `production`). |
| `CORS_ORIGIN` | Não | `http://localhost:3000` | Origem permitida para CORS com credenciais. |
| `JWT_SECRET` | Em prod | dev-only | Segredo de assinatura do access token JWT. |
| `JWT_REFRESH_SECRET` | Em prod | dev-only | Segredo de assinatura do refresh token JWT. |
| `JWT_EXPIRES_IN_SECONDS` | Não | `900` | Tempo de expiração do access token (15 min). |
| `JWT_REFRESH_EXPIRES_IN_SECONDS` | Não | `604800` | Tempo de expiração do refresh token (7 dias). |
| `BCRYPT_SALT_ROUNDS` | Não | `10` | Custo do hash bcrypt para senhas. |
| `DATABASE_URL` | Não | *(vazio)* | String de conexão PostgreSQL. Quando omitida fora do Docker, usa repositórios em memória. |
| `JUNTOS_SE_FAZ_API_URL` | Gateway 1 | *(vazio)* | Base URL do gateway Juntos Se Faz (`https://www.juntosefaz.com.br/gateway/api/v1`). |
| `JUNTOS_SE_FAZ_API_KEY` | Gateway 1 | *(vazio)* | Token Bearer da conta Juntos Se Faz Staging. |
| `PAGSMILE_API_URL` | Gateway 2 | *(vazio)* | Base URL da Pagsmile (`https://gateway-test.pagsmile.com`). |
| `PAGSMILE_APP_ID` | Gateway 2 | *(vazio)* | `app_id` da aplicação Pagsmile. |
| `PAGSMILE_SECURITY_KEY` | Gateway 2 | *(vazio)* | `security_key` da aplicação Pagsmile. |
| `PAYMENT_SANDBOX_MODE` | Não | `false` | Se `true` em desenvolvimento, permite simular aprovação local quando nenhum gateway está configurado (bloqueado em produção). |

No front-end (`client/`), as variáveis opcionais são:
- `NEXT_PUBLIC_API_URL` (padrão `http://localhost:3333`)
- `NEXT_PUBLIC_SITE_URL` (padrão `http://localhost:3000`)

---

## Como Executar Localmente

### Opção 1 — Docker Compose (recomendado: sobe PostgreSQL 16 + Server + Client)

1. Crie `server/.env` a partir de `server/.env.example` e informe suas credenciais de staging do gateway (ex.: `JUNTOS_SE_FAZ_API_URL` e `JUNTOS_SE_FAZ_API_KEY`).
2. Na raiz do projeto, execute:
   ```bash
   docker compose up --build -d
   ```
   As migrations SQL em `server/database/migrations/` são aplicadas automaticamente na inicialização do PostgreSQL.
3. *(Opcional)* Popule o banco com os seeders idempotentes de produtos, avaliações e transações:
   ```bash
   cd server
   yarn install
   yarn seed:all
   ```
4. Acesse:
   - **Front-end**: `http://localhost:3000`
   - **API**: `http://localhost:3333/health`

### Opção 2 — Execução manual com Yarn (Node.js 24+)

**Back-end (`server/`):**
```bash
cd server
cp .env.example .env
yarn install
# Se configurou DATABASE_URL no .env:
yarn db:setup   # roda todas as migrations + seeders
yarn dev        # inicia em http://localhost:3333
```

**Front-end (`client/`):**
```bash
cd client
yarn install
yarn dev        # inicia em http://localhost:3000
```

> **Conta de demonstração (modo in-memory):** `demo@juntossefaz.com` / `Senha@123` (ou crie uma nova conta diretamente pelo botão **Entrar → Criar conta**).

---

## Testes Automatizados

Toda a suíte roda de forma isolada e determinística (sem depender de banco externo ou internet):

```bash
# Back-end — 51 testes (domínio, casos de uso, bcrypt, JWT, troca de senha, gateways Juntos Se Faz & Pagsmile, fallback, fila assíncrona e rotas HTTP)
cd server
yarn typecheck
yarn test

# Front-end — 36 testes (baseApi + interceptor de refresh, mutations, hooks, carrinho, tema, avatar e modal de busca)
cd client
yarn typecheck
yarn lint
yarn test
yarn build
```

---

## Utilização de Inteligência Artificial

Em conformidade com a **Seção 8 do desafio**, segue a documentação transparente do uso de ferramentas de Inteligência Artificial durante o desenvolvimento:

- **Ferramenta utilizada:** **Google Antigravity** (assistente agêntico de desenvolvimento integrado ao ambiente local).
- **Etapas em que foi utilizada:**
  - Estruturação inicial da arquitetura hexagonal no back-end e scaffolding dos módulos (`auth`, `products`, `payments`).
  - Apoio na criação de componentes de interface no front-end, estilos Sass (Dark/Light Mode, animações de Toast e blur em modais), internacionalização (`i18next`) e SEO (`generateMetadata`, JSON-LD, Open Graph).
  - Apoio na escrita da integração com os gateways (**Juntos Se Faz** e **Pagsmile**), integração com **ViaCEP**, fila assíncrona de pagamentos, migrations SQL, `Dockerfile`/`docker-compose.yml` e testes automatizados.
  - Revisão e consolidação desta documentação (`README.md` e `CONVENTIONS.md`).
- **Finalidade da utilização:** Acelerar a criação de boilerplate, manter padronização estrita de tipagem TypeScript (sem `any`), explorar boas práticas de resiliência (fallback entre gateways, processamento assíncrono, refresh token `HttpOnly`) e ampliar a cobertura de testes unitários e de integração dentro do prazo do desafio.
- **Revisão, validação e testes realizados pelo candidato:**
  - Todas as decisões de produto, layout, fluxo de checkout, segurança e regras de negócio foram direcionadas, revisadas e ajustadas manualmente durante o desenvolvimento.
  - Bugs identificados em testes manuais reais no navegador (como fallback silencioso aprovando pagamentos sem URL configurada, estado residual no checkout após compra concluída, ajustes de endereço via ViaCEP e configuração de banco/Docker) foram diagnosticados e corrigidos iterativamente.
  - Todo o código foi validado com `tsc --noEmit`, `eslint`, build de produção (`next build` e `tsc && tsc-alias`), execução completa dos **87 testes automatizados** (`51` no back-end e `36` no front-end) e validação em containers reais via `docker compose up --build`.

---

## Convenções do Projeto

Consulte [CONVENTIONS.md](./CONVENTIONS.md) para detalhes sobre estrutura de pastas, separação de `props.ts`, entidades, enums centralizados, JSDoc, i18n e boas práticas seguidas no repositório.
