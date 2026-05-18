---
name: ERP TypeScript Recreation
overview: Recreate the entire JavaScript ERP front-end from `ERP-system-front-end/` into the empty `erp-system/` folder as a strict TypeScript Next.js 16 app with enterprise feature-based architecture, `next-intl` for English and Dari (`fa`, RTL), and an env-switchable API layer (mocks vs real backend).
todos:
  - id: scaffold
    content: "Scaffold erp-system: Next.js 16 + TS strict + Tailwind 4 + deps + .env.example"
    status: completed
  - id: i18n-api
    content: Set up next-intl (middleware, [locale] routing, en/fa messages) and lib/api client + mock router
    status: completed
  - id: shell
    content: "Port app shell: providers, Redux slices, AppLayout/Sider/Header, login gate, TabProvider, globals.css"
    status: completed
  - id: batch-a-finance
    content: Migrate dashboard/home + journalEntries, reconciliation, wallet, expense, fixed-asset
    status: completed
  - id: batch-b-commerce
    content: Migrate sell/[id], buy, production, approval
    status: completed
  - id: batch-c-master
    content: Migrate suppliers, customers, shareholders, staff
    status: completed
  - id: batch-d-inventory
    content: Migrate stock (+ product_profile) and project modules
    status: completed
  - id: batch-e-branches
    content: Migrate full branches route tree (13 routes)
    status: completed
  - id: batch-f-settings
    content: Migrate setting + currency_settings
    status: completed
  - id: qa-parity
    content: Build/lint, en+fa RTL smoke test all 43 routes, mock vs API mode verification
    status: completed
isProject: false
---

# ERP System TypeScript Recreation Plan

## Source vs target

|          | Source                                           | Target                                     |
| -------- | ------------------------------------------------ | ------------------------------------------ |
| Path     | [`ERP-system-front-end/`](ERP-system-front-end/) | [`erp-system/`](erp-system/) (empty)       |
| Language | JS/JSX (~283 files)                              | TypeScript strict                          |
| i18n     | Custom `LanguageProvider` + `dictionary.js`      | **next-intl** with `en` / `fa` locales     |
| Routes   | 43 `page.js`/`page.jsx` under `src/app`          | Same URL surface under `src/app/[locale]/` |
| Data     | Mixed `fetch` + inline mocks                     | **Unified API client** + per-domain mocks  |

You chose **full parity** (all modules) and **env-based API switching** (mocks in dev, real API when configured).

---

## Target architecture

```mermaid
flowchart TB
  subgraph app [App Router]
    middleware[middleware.ts locale detect]
    localeLayout["[locale]/layout.tsx"]
    pages["[locale]/(dashboard)/* pages"]
    login["[locale]/(auth)/login"]
  end

  subgraph providers [Providers]
    nextIntl[next-intl]
    antd[Ant Design ConfigProvider RTL]
    redux[Redux Toolkit]
    theme[Theme + dark mode]
  end

  subgraph features [Feature modules]
  home[shell + home]
  sell[sell buy]
  ops[stock staff branches]
  finance[journal wallet reconciliation]
  master[suppliers customers settings]
  end

  subgraph data [Data layer]
    apiClient[lib/api/client.ts]
    envSwitch{USE_MOCK?}
    mocks[mocks/*.ts]
    backend[External API]
  end

  middleware --> localeLayout
  localeLayout --> providers
  providers --> pages
  pages --> features
  features --> apiClient
  apiClient --> envSwitch
  envSwitch -->|true| mocks
  envSwitch -->|false| backend
```

### Proposed folder structure

```
erp-system/
├── messages/
│   ├── en.json                 # migrated from dictionary.js + inline strings
│   └── fa.json                 # Dari/Persian (fa locale, RTL)
├── public/                     # copy from source
├── src/
│   ├── app/
│   │   └── [locale]/
│   │       ├── layout.tsx      # html lang, dir, providers
│   │       ├── page.tsx        # financial dashboard hub
│   │       ├── (auth)/login/page.tsx
│   │       └── (dashboard)/    # route group: AppLayout wrapper
│   │           ├── layout.tsx
│   │           ├── approval/
│   │           ├── sell/[id]/
│   │           ├── buy/
│   │           ├── stock/ ...
│   │           └── (all 43 routes)
│   ├── components/
│   │   ├── layout/             # AppLayout, AppSider, AppHeader, AppContent
│   │   ├── ui/                 # shared modals, loaders, search
│   │   └── providers/          # ReduxProvider, ThemeProvider
│   ├── features/               # domain logic (co-located per module)
│   │   ├── home/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   ├── types/
│   │   │   └── hooks/
│   │   ├── sell/
│   │   ├── buy/
│   │   └── ... (one folder per sidebar module)
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts       # typed fetch, errors, auth header hook
│   │   │   ├── config.ts       # reads env
│   │   │   └── types.ts
│   │   ├── utils/              # formatters: fa-AF dates, currency
│   │   └── constants/
│   ├── store/
│   │   ├── index.ts
│   │   ├── hooks.ts            # useAppDispatch, useAppSelector
│   │   └── slices/             # sell, currencyRate, presale (typed)
│   ├── types/                  # shared domain types
│   ├── hooks/
│   ├── i18n/
│   │   ├── routing.ts          # locales: en, fa
│   │   └── request.ts
│   └── mocks/                  # domain mock implementations
│       ├── index.ts
│       ├── stock.ts
│       └── ...
├── middleware.ts               # next-intl locale prefix
├── next.config.ts
├── tsconfig.json               # strict, paths @/*
├── .env.example
└── package.json
```

**Routing convention:** All user-facing URLs become locale-prefixed, e.g. `/en/stock`, `/fa/sell/1`. Middleware redirects `/` → default locale. This replaces ad-hoc `localStorage.lang` while still persisting preference via cookie (`NEXT_LOCALE`).

---

## Foundation setup (Phase 0)

1. **Scaffold** with `create-next-app` (App Router, TypeScript, Tailwind, ESLint, `src/` dir) inside [`erp-system/`](erp-system/).
2. **Align dependencies** with source [`package.json`](ERP-system-front-end/package.json): `antd@6`, `@ant-design/nextjs-registry`, `@reduxjs/toolkit`, `react-redux`, `apexcharts`, `dayjs`, `fuse.js`, `jspdf`, `xlsx`, `lottie-react`, etc., plus **`next-intl`**.
3. **TypeScript config:** `strict: true`, `noUncheckedIndexedAccess`, path alias `@/*` → `./src/*`.
4. **Environment contract** (`.env.example`):

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
NEXT_PUBLIC_USE_MOCK=true
NEXT_PUBLIC_DEFAULT_LOCALE=en
```

5. **API client** (`src/lib/api/client.ts`):
   - `getApiConfig()` reads `NEXT_PUBLIC_USE_MOCK` and `NEXT_PUBLIC_API_BASE_URL`
   - Each feature service calls `apiRequest<T>(path, options)` which either:
     - delegates to `mocks.<domain>.handler(path, options)`, or
     - `fetch(`${baseUrl}${path}`, ...)` with typed response / `ApiError`
   - Mirror existing relative paths (`/api/...`) from source services (e.g. [`reconciliationService.js`](ERP-system-front-end/src/app/reconciliation/services/reconciliationService.js))

---

## Localization (English + Dari)

| Concern                  | Approach                                                                                                                                                                                                                                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Library                  | **next-intl** (App Router integration)                                                                                                                                                                                                                                                                                                           |
| Locales                  | `en` (LTR), `fa` (RTL — Dari uses `fa` / `fa-AF` formatting)                                                                                                                                                                                                                                                                                     |
| Messages                 | Split [`dictionary.js`](ERP-system-front-end/src/provider/home/dictionary.js) (~700 lines) + [`sidebarAndHeader/dictionary.js`](ERP-system-front-end/src/provider/sidebarAndHeader/dictionary.js) + [`sell/dictionary.js`](ERP-system-front-end/src/provider/sell/dictionary.js) into namespaced JSON: `common`, `sidebar`, `home`, `sell`, etc. |
| Migration pattern        | Replace `useLanguage().t.sidebar.home` → `useTranslations('sidebar')` + `t('home')`                                                                                                                                                                                                                                                              |
| RTL                      | `dir={locale === 'fa' ? 'rtl' : 'ltr'}` on `<html>` in [`[locale]/layout.tsx`](erp-system/src/app/[locale]/layout.tsx); Ant Design `ConfigProvider direction={...}` in dashboard layout                                                                                                                                                          |
| Numbers/dates            | Shared helpers in `src/lib/utils/locale.ts`: `formatNumber(value, locale)`, `formatDate(date, locale)` using `fa-AF` for `fa`                                                                                                                                                                                                                    |
| Inline bilingual strings | Audit during module migration; move to `messages/fa.json` / `en.json` (grep for Persian Unicode ranges in each feature)                                                                                                                                                                                                                          |

**Compatibility shim (temporary):** Optional `useLegacyT()` wrapper mapping old `t.*` keys during bulk migration, removed before completion.

---

## App shell (Phase 1)

Port and type these first — they wrap every page:

| Source                                                                      | Target                                                                                                                           |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| [`layout.js`](ERP-system-front-end/src/app/layout.js)                       | `[locale]/layout.tsx` + provider tree                                                                                            |
| [`clientWrapper.js`](ERP-system-front-end/src/app/clientWrapper.js)         | `components/providers/ReduxProvider.tsx`                                                                                         |
| [`AppLayout.jsx`](ERP-system-front-end/src/components/layout/AppLayout.jsx) | `(dashboard)/layout.tsx` — login gate, dark mode, RTL ConfigProvider                                                             |
| [`AppSider.jsx`](ERP-system-front-end/src/components/layout/AppSider.jsx)   | `components/layout/AppSider.tsx` — menu from [`AppSider` lines 164–191](ERP-system-front-end/src/components/layout/AppSider.jsx) |
| [`AppHeader.jsx`](ERP-system-front-end/src/components/layout/AppHeader.jsx) | `AppHeader.tsx` + `ProfileDropdown.tsx`                                                                                          |
| [`TabProvider`](ERP-system-front-end/src/provider/TabProvider.jsx)          | `components/providers/TabProvider.tsx`                                                                                           |
| [`login/page.jsx`](ERP-system-front-end/src/app/login/page.jsx)             | `(auth)/login/page.tsx` — preserve demo `admin/admin` via auth slice or context; structure for real JWT later                    |
| Redux [`store.js`](ERP-system-front-end/src/store/store.js)                 | Typed store + slices: `sell`, `currencyRate`, `presale`                                                                          |
| [`globals.css`](ERP-system-front-end/src/app/globals.css)                   | Copy Tailwind v4 + CSS variables                                                                                                 |

---

## Feature migration (Phase 2 — full parity)

Migrate **all 43 routes** by copying source logic into `features/<name>/` and thin `page.tsx` re-exports. Internal order minimizes blockers:

### Batch A — Dashboard & finance core

- `/` — [`page.js`](ERP-system-front-end/src/app/page.js) + [`home/pages/*`](ERP-system-front-end/src/app/home/pages/)
- `/journalEntries`, `/reconciliation`, `/wallet`, `/expense`, `/fixed-asset`, `/fixed-asset/add`

### Batch B — Sales & procurement

- `/sell/[id]` (largest: POS, presale, returns)
- `/buy` (mirror pattern)
- `/production`, `/approval`

### Batch C — Master data

- `/suppliers` (+ add, edit, details)
- `/customers` (+ `[id]`)
- `/shareholders` (+ profile)
- `/staff` (+ `[id]`)

### Batch D — Inventory & assets

- `/stock` (+ `product_profile/[id]` — many sub-pages under `stock/pages/`)
- `/project` (+ `[id]`)

### Batch E — Branches (deepest tree)

- `/branches`, `/branches/new`, `/branches/reports`
- `/branches/[id]/*` (users, teams, tickets, facilities, approvals, info, edit)

### Batch F — Settings

- `/setting`, `/setting/currency_settings`

### Per-feature migration checklist

1. Create `features/<module>/types/*.ts` from props/mock shapes
2. Port `services/*` → `features/<module>/services/*.ts` using `apiRequest`
3. Extract mocks → `src/mocks/<module>.ts` registered in mock router
4. Port components (`.jsx` → `.tsx`, explicit props interfaces)
5. Split pages **>400 LOC** (e.g. [`journalEntries/page.jsx`](ERP-system-front-end/src/app/journalEntries/page.jsx) ~847 LOC) into subcomponents under `features/`
6. Add `page.tsx` route file importing feature entry component
7. Replace `useLanguage` / inline strings with `useTranslations`
8. Verify RTL layout and `fa-AF` number formatting on tables/charts

---

## TypeScript conventions

- **No `any`** except at mock boundaries; use `unknown` + Zod optional later
- **Colocate types** in `features/*/types/`; promote shared types to `src/types/`
- **Redux:** `RootState`, `AppDispatch` from store; typed selectors
- **Ant Design:** use `import type { TableProps } from 'antd'` for table columns
- **Client components:** `'use client'` only where needed (layouts with hooks, charts, forms); keep data-fetching services importable from either side
- **Services return** `Promise<ApiResult<T>>` with discriminated union for errors

---

## API / mock switching

```typescript
// src/lib/api/config.ts
export function shouldUseMock(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === "true";
}

// src/lib/api/client.ts
export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  if (shouldUseMock()) {
    return mockRouter.resolve<T>(path, init);
  }
  const res = await fetch(`${getBaseUrl()}${path}`, init);
  if (!res.ok) throw new ApiError(res.status, await res.text());
  return res.json() as T;
}
```

- Port each existing `fetch('/api/...')` call verbatim; implement matching mock in `src/mocks/`
- For pages that today use **only inline arrays** (stock, staff, suppliers search), wrap data access in service functions so toggling `USE_MOCK=false` has a single swap point

---

## Route map (parity checklist)

All routes under `src/app/[locale]/(dashboard)/`:

- `page.tsx` (home/financial tabs)
- `approval`, `production`, `sell/[id]`, `buy`
- `suppliers`, `suppliers/add`, `suppliers/edit/[id]`, `suppliers/details/[id]`
- `customers`, `customers/[id]`
- `expense`, `stock`, `stock/product_profile/[id]`
- `staff`, `staff/[id]`
- `branches`, `branches/new`, `branches/reports`, `branches/[id]`, `branches/[id]/users`, `branches/[id]/users/[userId]/edit`, `branches/[id]/teams`, `branches/[id]/tickets`, `branches/[id]/tickets/[ticketId]`, `branches/[id]/facilities`, `branches/[id]/info`, `branches/[id]/edit`, `branches/[id]/approvals`, `branches/[id]/approvals/[requestId]`
- `wallet`, `shareholders`, `shareholders/pages/shareholder_profile/[id]`
- `fixed-asset`, `fixed-asset/add`, `project`, `project/[id]`
- `journalEntries`, `reconciliation`, `setting`, `setting/currency_settings`
- `(auth)/login`

---

## Quality gates (Phase 3)

1. `npm run build` — zero TS errors
2. `npm run lint` — ESLint + `eslint-config-next`
3. **Locale smoke test:** every route at `/en/...` and `/fa/...` (sidebar, tables, modals, charts)
4. **Mock mode:** `NEXT_PUBLIC_USE_MOCK=true` — all flows work offline
5. **API mode:** `USE_MOCK=false` + valid `API_BASE_URL` — spot-check services that hit real backend
6. **Visual parity:** compare key screens side-by-side with source app (dashboard, sell POS, stock, branches detail)

---

## Key improvements over source (without changing UX)

- Strict TypeScript and smaller page components
- Namespaced i18n JSON instead of monolithic dictionary
- Locale in URL (shareable, SEO-friendly) with cookie persistence
- Centralized API + mocks (your requested env switch)
- Feature folders instead of deep `app/<feature>/components` duplication (sell/buy shared patterns → `features/commerce/` utilities where identical)

---

## Risk notes

- **Volume:** ~283 files is a large single effort; largest files (`journalEntries`, `stock`, `branches`) need explicit splitting to stay maintainable
- **Inline Persian/English:** not all strings use `useLanguage` (~40 files do); full Dari coverage requires per-module string audit
- **No `src/app/api` in source:** real backend is external; mock router must cover all `fetch` paths until backend is ready
- **Auth is demo-only today:** preserve behavior; add `src/features/auth/` stub for future token/cookie integration without blocking parity
