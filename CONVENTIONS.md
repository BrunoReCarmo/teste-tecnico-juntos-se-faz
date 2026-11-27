# Project Conventions & Architecture Guide

This document summarizes all architectural decisions, folder conventions, and coding rules established for this project (`client/` in Next.js and `server/` in Express).

---

## 1. General Rules

- **Strict TypeScript**: `any` is strictly forbidden across both `client` and `server`. Use `unknown` with runtime type guards or Zod schemas.
- **JSDoc in English**: All interfaces, types, exported hooks, and key functions must be documented with JSDoc (`/** ... */`) written in **English**.
- **Path Aliases**: Both `client` and `server` use `@/*` mapped to `./src/*` (avoid `../../` parent relative imports).
- **Internationalization (i18n)**:
  - Default locale is `pt-BR`, structured to allow adding new locales easily.
  - Client uses `i18next` + `react-i18next` (`client/src/i18n/`).
  - Server uses a typed message catalog (`server/src/shared/i18n/` with `MessageKey` enum and `t()` helper).
- **No Loose Constants / Magic Strings**:
  - Fixed values, endpoints, error codes, HTTP statuses, storage keys, themes, and notification types must live in enums (`client/src/enum/` and `server/src/shared/enum/`).

---

## 2. Client (`client/src/`)

### Folder Structure
```text
client/src/
├── api/
│   ├── baseApi/                # Shared Axios client, token storage, refresh interceptor & error normalization
│   │   ├── client.ts
│   │   ├── error.ts
│   │   ├── index.ts
│   │   ├── props.ts
│   │   └── tokenStorage.ts
│   └── use<Feature>/           # React Query hooks per feature (e.g. useLogin, useProducts)
│       ├── index.ts
│       ├── props.ts            # Request/response contracts
│       ├── queryKeys.ts        # Query/mutation key factory (e.g. LoginQueryKeys, ProductQueryKeys)
│       └── mutation/ | query/
│           ├── index.ts        # React Query hook (uses useMemo for options/derived values)
│           ├── props.ts        # Hook options & result interfaces
│           └── server.ts       # HTTP call delegating to baseApi
├── components/
│   └── <ComponentName>/
│       ├── index.tsx           # Presentational UI only (logic extracted to hooks/)
│       ├── props.ts            # Component props interface (with English JSDoc)
│       └── styles.module.scss  # Sass module using variables from ../../styles/variables
├── entities/                   # Domain entities decoupled from API contracts
│   ├── products/
│   │   ├── index.ts            # Product entity
│   │   └── highlights/
│   │       └── index.ts        # ProductHighlight entity
│   └── user/
│       └── index.ts            # AuthenticatedUser entity
├── enum/                       # Centralized enums (AuthEndpoint, HttpStatus, ThemeMode, etc.)
├── hooks/
│   └── use<HookName>/
│       ├── index.ts            # Decoupled business/UI logic
│       └── props.ts            # Hook interfaces
├── i18n/                       # i18next config, locales (pt-BR), and typed keys
├── providers/
│   └── <ProviderName>/
│       ├── index.tsx           # ThemeProvider, I18nProvider, NotificationProvider, QueryProvider, AuthProvider, CartProvider
│       └── props.ts
├── styles/
│   ├── _variables.scss         # Sass tokens mapped to CSS custom properties
│   └── globals.scss            # Dark & Light theme definitions ([data-theme='dark' | 'light'])
└── utils/
    └── <utilName>/
        └── index.ts            # Pure helpers (e.g. validateLogin, formatPrice)
```

### Key Client Conventions
- **Interfaces**: Every `interface` in the client belongs in a `props.ts` file — except domain entities, which live in `src/entities/<entity>/index.ts` (and nested sub-entities such as `src/entities/products/highlights/index.ts`).
- **React Query & Axios**:
  - All HTTP requests go through `baseApi` (`Axios` with `withCredentials: true`, automatic `Authorization: Bearer <token>` header, and automatic `POST /auth/refresh` retry on `401`).
  - Never export loose query/mutation key arrays — always create `<Feature>QueryKeys` in `queryKeys.ts`.
  - Use `useMemo` for React Query options and derived state to prevent unnecessary re-renders.
- **Notifications**:
  - Use `useNotificationService()` (`success`, `error`, `warning` with `{ title, subtitle?, durationMs? }`) in mutation `onSuccess` / `onError` callbacks to trigger toasts.
- **UI & Theming**:
  - Styling uses Sass Modules (`.module.scss`) referencing tokens from `src/styles/_variables.scss`.
  - Support both **Dark** (default) and **Light** modes via `ThemeProvider` / `useTheme`.
  - Authentication is presented in a global `LoginModal` managed by `AuthProvider`.
  - Adding/incrementing cart items always validates real-time stock against the server (`POST /cart/validate`).

---

## 3. Server (`server/`)

### Hexagonal Architecture (`server/src/modules/<module>/`)
- **`domain/`**: Entities, value objects, models, domain errors, and output ports (interfaces).
- **`application/use-cases/`**: Use cases orchestrating domain rules and ports.
- **`adapters/out/`**: Output adapters (`Postgres*Repository` via `SqlClient`, `InMemory*Repository`, `BcryptPasswordHasher`, `JwtTokenService`).
- **`adapters/in/http/`**: Express routes, controllers, Zod contracts, and auth middlewares (`requireAuth`, `optionalAuth`).

### Auth & Security
- **Access Token**: Short-lived JWT returned in the JSON response body and sent via `Authorization: Bearer <token>`.
- **Refresh Token**: Long-lived JWT stored in an `HttpOnly` cookie (`SameSite=Lax`, `Path=/auth`), hashed with SHA-256 in persistence, rotated on `POST /auth/refresh`, and revoked on `POST /auth/logout`.
- **Auth Middlewares**:
  - `requireAuth`: Protects private routes (e.g. `GET /auth/me`).
  - `optionalAuth`: Allows public store routes (e.g. `GET /products`, `POST /cart/validate`, `GET /store/status`) to work for both guests and authenticated users.

### Error Handling & i18n
- Centralize all error codes in `ApiErrorCode`, status codes in `HttpStatus`, and messages in `MessageKey` (`server/src/shared/i18n/locales/pt-BR.ts`).
- Build error payloads using the shared `apiError()` helper in `server/src/shared/http/api-error.ts`.

### Mocks, Migrations, Seeders & Docker
- **Local Mock Users**: Stored in `server/mocks/users.json` (**gitignored**). Keep `server/mocks/users.example.json` tracked as a template.
- **Database Migrations**: SQL files in `server/database/migrations/` (auto-applied by Docker Compose Postgres).
- **Seeders**: Product seeder in `server/database/seeders/seed-products.ts` (`yarn seed:products`).
- **Docker**: Multi-stage `server/Dockerfile` + root `docker-compose.yml` (supports running standalone with mocks or with `--profile db` for PostgreSQL).

---

## 4. Automated Testing (No Live Database Required)

- **Server**: Vitest + Supertest with in-memory repositories and fakes (`yarn test` in `server/`).
- **Client**: Vitest + Testing Library + happy-dom with a fake Axios adapter (`yarn test` in `client/`).
- Always run `yarn typecheck`, `yarn test`, and `yarn lint` (client) after changes.
