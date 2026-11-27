# Juntos se Faz — E-commerce Full-Stack (Next.js 16 + Express Hexagonal)

Aplicação de e-commerce de eletrônicos construída com **Next.js 16 (App Router)** no front-end e **Express + TypeScript em Arquitetura Hexagonal** no back-end, com tipagem estrita (sem `any`), autenticação com rotação de refresh token, validação de estoque em tempo real, checkout resiliente com fallback de gateways, suporte a **Dark/Light Mode**, busca global (`Ctrl+K` / `⌘K`), internacionalização (`pt-BR`) e **SEO avançado com estratégia híbrida SSG/ISR**.

---

## Sumário

1. [Arquitetura Geral](#arquitetura-geral)
2. [Abordagem Híbrida de Renderização (SSG + ISR + PPR + CSR)](#abordagem-híbrida-de-renderização-ssg--isr--ppr--csr)
3. [SEO, Open Graph e Dados Estruturados (Google)](#seo-open-graph-e-dados-estruturados-google)
4. [Back-end em Arquitetura Hexagonal](#back-end-em-arquitetura-hexagonal)
5. [Gateways de Pagamento com Fallback](#gateways-de-pagamento-com-fallback)
6. [Como Rodar o Projeto](#como-rodar-o-projeto)
7. [Testes Automatizados](#testes-automatizados)
8. [Convenções do Projeto](#convenções-do-projeto)

---

## Arquitetura Geral

```text
.
├── client/                  # Front-end Next.js 16 + React 19 + React Query + Axios + Sass + i18next
│   └── src/
│       ├── api/             # baseApi (Axios + refresh interceptor), useLogin, useRegister, useProducts, useTransactions
│       ├── app/             # Rotas App Router, layouts com generateMetadata/generateStaticParams, OG, robots e sitemap
│       ├── components/      # UI desacoplada (index.tsx, props.ts, styles.module.scss)
│       ├── entities/        # Entidades de domínio no client (Product, ProductHighlight, ProductReview, Transaction, User)
│       ├── enum/            # Enums centralizados (endpoints, status HTTP, erros, tema, avatar, i18n)
│       ├── hooks/           # Lógica desacoplada da UI (useAuth, useCart, useLoginForm, useRegisterForm, useSearch, useTheme, useNotificationService)
│       ├── i18n/            # Traduções tipadas (pt-BR)
│       ├── lib/             # Camada server-side com 'use cache' para ISR/metadata
│       ├── providers/       # Contextos globais (Theme, I18n, Notification, Query, Auth, Cart, Search)
│       └── styles/          # Tokens Sass + variáveis CSS (Dark/Light Mode)
├── server/                  # Back-end Express + TypeScript (Arquitetura Hexagonal)
│   ├── database/
│   │   ├── migrations/      # SQL de users, refresh_tokens, products, product_reviews e transactions
│   │   └── seeders/         # Seeders idempotentes de produtos, avaliações e transações
│   ├── mocks/               # users.example.json (versionado) e users.json (ignorado pelo Git)
│   ├── src/
│   │   ├── config/          # Leitura de .env, loader de mocks e catálogos de seed
│   │   ├── modules/         # auth/, products/, payments/ (domain, application, adapters/in, adapters/out)
│   │   └── shared/          # Enums globais, i18n (pt-BR), apiError e errorHandler
│   └── Dockerfile           # Build multi-stage Node 24 Alpine
├── docker-compose.yml       # Orquestração do server + perfil opcional `db` com PostgreSQL 16
└── CONVENTIONS.md           # Guia detalhado das convenções adotadas no repositório
```

---

## Abordagem Híbrida de Renderização (SSG + ISR + PPR + CSR)

O front-end utiliza **Next.js 16** com `cacheComponents: true` e `partialPrefetching: true` (`client/next.config.ts`), combinando renderização estática no build, revalidação incremental sob demanda (ISR) e hidratação dinâmica no cliente conforme o perfil de cada rota:

| Rota | Estratégia | Por que essa estratégia? |
| :--- | :--- | :--- |
| `/` | **SSG + Hidratação Client** | Entrega o shell HTML, hero, categorias, bloco FAQ e JSON-LD instantaneamente; o catálogo e o estoque são sincronizados via React Query. |
| `/categories` | **SSG (`Static`)** | Vitrine de categorias com conteúdo estável, pré-renderizada 100% no build. |
| `/categories/[category]` | **SSG + ISR (`generateStaticParams` + `generateMetadata`)** | Pré-renderiza no build todas as categorias conhecidas (`wearables`, `audio`, `computers`, `mobile`, `accessories`) com título, `canonical` e Open Graph dedicados. Categorias adicionadas futuramente são renderizadas sob demanda e cacheadas via ISR. |
| `/products/[slug]` | **SSG + ISR (`'use cache'` + `cacheLife('hours')`)** | Pré-renderiza os produtos principais no build com metadata e imagem OG individuais. Novos produtos criados no banco entram automaticamente sob demanda (Partial Prerender + ISR) e são revalidados periodicamente em cache (`hours`), enquanto preço/estoque/carrinho continuam validados em tempo real na API. |
| `/account` | **CSR privado (`noindex, nofollow`)** | Página autenticada com dados pessoais (perfil, cor de avatar e histórico de transações). Não deve ser indexada nem cacheada publicamente. |

### Como funciona o cache server-side para ISR

O módulo `client/src/lib/seo-catalog.ts` utiliza a diretiva `'use cache'` do Next.js 16 com `cacheLife('hours')`:
- Durante o build ou na primeira visita de um novo produto, consulta `GET /products/:slug` no servidor Express para gerar `<title>`, `<meta name="description">`, `canonical` e `og:image` reais do produto.
- Caso o build rode em ambiente offline (sem a API no ar), faz fallback automático para o catálogo estático de metadados, garantindo builds determinísticos em CI/CD.

---

## SEO, Open Graph e Dados Estruturados (Google)

- **Metadata global e por rota**:
  - `metadataBase` configurável via `NEXT_PUBLIC_SITE_URL`, `title.template` (`%s | Juntos se Faz`), `keywords`, `canonical`, `robots`/`googleBot` (`max-image-preview: 'large'`), `openGraph` (`pt_BR`) e `twitter` (`summary_large_image`).
- **Imagem Open Graph dinâmica**:
  - `client/src/app/opengraph-image.tsx` gera automaticamente uma imagem `1200x630` via `next/og` na identidade visual da loja para pré-visualizações em WhatsApp, LinkedIn, X e Slack.
  - Nas páginas `/products/[slug]`, `generateMetadata` sobrescreve `openGraph.images` com a foto real do produto.
- **Indexação automática**:
  - `client/src/app/robots.ts`: permite indexação de `/`, `/categories/` e `/products/`, bloqueia `/account` e aponta para `/sitemap.xml`.
  - `client/src/app/sitemap.ts`: gera `/sitemap.xml` com a home, categorias e páginas de produtos.
- **Dados estruturados JSON-LD (Schema.org)**:
  - **`BreadcrumbList`**: emitido automaticamente pelo componente `<Breadcrumb />` em `/categories`, `/categories/[category]`, `/products/[slug]` e `/account`.
  - **`Product` + `Offer` + `AggregateRating` + `Review`**: emitido em `/products/[slug]` com preço em `BRL`, disponibilidade (`InStock`/`OutOfStock`), nota média e avaliações dos clientes.
  - **`FAQPage`**: emitido na Home pelo bloco institucional `<StoreSeoSection />` em 2 colunas.

---

## Back-end em Arquitetura Hexagonal

Cada módulo (`auth`, `products`, `payments`) separa estritamente:
- **`domain/`**: entidades, value objects, erros de domínio e ports (interfaces de repositório, hash, token e gateway).
- **`application/use-cases/`**: regras de negócio independentes de framework (`LoginUseCase`, `RegisterUseCase`, `RefreshTokenUseCase`, `LogoutUseCase`, `ListProductsUseCase`, `GetProductDetailUseCase`, `ValidateCartItemUseCase`, `CheckoutUseCase`, `ListUserTransactionsUseCase`).
- **`adapters/out/`**: implementações intercambiáveis (`Postgres*Repository` via `SqlClient`, `InMemory*Repository`, `BcryptPasswordHasher`, `JwtTokenService`, gateways de pagamento).
- **`adapters/in/http/`**: rotas, controllers, contratos Zod e middlewares `requireAuth` (rotas protegidas) e `optionalAuth` (rotas públicas que adaptam a resposta quando há sessão).

### Fluxo de Autenticação
- `POST /auth/login` e `POST /auth/register`: devolvem `accessToken` (JWT curto) no JSON e gravam `refresh_token` em cookie **`HttpOnly`** (`SameSite=Lax`, `Path=/auth`), armazenando apenas o hash SHA-256 no repositório.
- `POST /auth/refresh`: rotaciona o refresh token e revoga o anterior.
- `POST /auth/logout`: revoga o refresh token e limpa o cookie.
- No client, o interceptor Axios em `client/src/api/baseApi/client.ts` anexa `Authorization: Bearer <token>` automaticamente e, ao receber `401`, executa `POST /auth/refresh` (com deduplicação de chamadas simultâneas) e refaz a requisição original.

---

## Gateways de Pagamento com Fallback

O módulo `server/src/modules/payments` implementa o padrão **Primary → Fallback** via `ResilientPaymentGateway`:
1. Tenta processar a cobrança no gateway primário (**Juntos Se Faz**).
2. Em caso de falha/indisponibilidade, aciona automaticamente o gateway secundário (**Pagsmile**).
3. Todas as URLs e credenciais vivem exclusivamente em variáveis de ambiente no servidor (`server/.env.example`) e nunca são expostas ao front-end ou nas respostas HTTP.

---

## Como Rodar o Projeto

### 1. Desenvolvimento local (sem precisar subir PostgreSQL)

Quando `DATABASE_URL` não está definida, o servidor utiliza automaticamente repositórios em memória com produtos, avaliações, transações e os usuários de `server/mocks/users.json` (arquivo ignorado pelo Git; copie `server/mocks/users.example.json` se necessário).

**Terminal 1 — Server (porta 3333):**
```bash
cd server
yarn install
yarn dev
```

**Terminal 2 — Client (porta 3000):**
```bash
cd client
yarn install
yarn dev
```

Acesse `http://localhost:3000` (credencial demo padrão: `demo@juntossefaz.com` / `Senha@123`).

### 2. Rodando com Docker (e PostgreSQL opcional)

Somente o servidor com mocks:
```bash
docker compose up --build
```

Com PostgreSQL 16 (aplicando todas as migrations automaticamente) + seeders:
```bash
# Descomente DATABASE_URL em docker-compose.yml e suba com o perfil db:
docker compose --profile db up --build

# Em outro terminal, popule o banco com os seeders idempotentes:
cd server
yarn seed:products
yarn seed:reviews
yarn seed:transactions
```

---

## Testes Automatizados

Os testes rodam integralmente sem depender de banco de dados ativo (usando repositórios em memória, fakes e adapter Axios fake):

```bash
# Back-end (46 testes — domínio, casos de uso, bcrypt, JWT, fallback de pagamento e rotas HTTP)
cd server
yarn typecheck
yarn test

# Front-end (36 testes — baseApi + refresh interceptor, mutations, hooks, carrinho, tema, avatar e Ctrl+K)
cd client
yarn typecheck
yarn lint
yarn test
yarn build
```

---

## Convenções do Projeto

Consulte [CONVENTIONS.md](./CONVENTIONS.md) para a lista completa de padrões de pasta, nomenclatura (`props.ts`, `entities/`, `enum/`, `queryKeys.ts`), JSDoc em inglês, i18n e boas práticas seguidas no repositório.
