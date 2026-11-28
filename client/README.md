# Juntos se Faz — Front-end (`client/`)

Interface web do e-commerce **Juntos se Faz**, desenvolvida com **Next.js 16 (App Router)**, **React 19**, **TypeScript** (zero `any`), **TanStack React Query**, **Axios**, **Framer Motion**, **Sass (CSS Modules)** e **i18next (`pt-BR`)**.

> Para a visão geral completa do projeto, integração com gateways, Docker Compose e documentação de IA, consulte o [README.md raiz](../README.md).

---

## Estrutura de Pastas

```text
client/src/
├── api/            # baseApi (Axios + Bearer + refresh 401), useLogin, useRegister, useChangePassword, useProducts, useTransactions, useViaCep
├── app/            # Rotas: /, /categories, /categories/[category], /products/[slug], /checkout, /account, /400, /500, not-found, error, global-error
├── components/     # Componentes isolados (index.tsx, props.ts, styles.module.scss) — inclui Skeleton, ErrorFeedback, ProductCard, Modal (blur), Toast
├── constants/      # Constantes estáticas (catalog.constants, checkout.constants, account.constants)
├── entities/       # Modelos de domínio (Product, Transaction, User, etc.)
├── enum/           # Enums centralizados (endpoints, métodos de pagamento, status HTTP, abas da conta, tema, i18n)
├── hooks/          # Hooks de estado/negócio (useAuth, useCart, useTheme, useNotificationService, useSearch)
├── i18n/           # Traduções tipadas em pt-BR
├── lib/            # Camada server-side com 'use cache' para SSG/ISR e metadata
├── providers/      # Contextos globais (Theme, I18n, Notification, Query, Auth, Cart, Search)
├── styles/         # Tokens Sass e variáveis CSS (Dark / Light Mode)
└── utils/          # Máscaras e validações (validateCheckout, formatPrice)
```

---

## Variáveis de Ambiente (opcionais)

| Variável | Padrão | Descrição |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3333` | URL pública da API Express. |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Base URL usada em `metadataBase`, `canonical`, `sitemap.xml` e `robots.txt`. |
| `INTERNAL_API_URL` | *(vazio)* | URL interna da API dentro da rede Docker (`http://server:3333`) para SSR/ISR. |

---

## Scripts

```bash
yarn install      # Instala dependências
yarn dev          # Servidor de desenvolvimento em http://localhost:3000
yarn typecheck    # Verificação TypeScript (tsc --noEmit)
yarn lint         # ESLint 9
yarn test         # Suíte Vitest + Testing Library + Happy DOM (36 testes)
yarn build        # Build de produção Next.js 16 (Turbopack + SSG/ISR)
yarn start        # Sobe o build de produção
```
