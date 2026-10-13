# web-saas starter (Next.js 16 + Tailwind 4 + TanStack Query + Better Auth + Orval)

A runnable SaaS front end for `starters/backend-api`: sign-in/up (password, magic link, passkey), organisation
onboarding, projects, a presigned file-upload flow with WebP previews, an inbox with preferences, and
permission-aware UI. `src/kit` is a **symlink** to `components/web`, so the kit's components are exercised in
place. A project copies this folder and runs `scripts/vendor-kit.sh` to turn it into real files.

```bash
cd starters && cp .env.example .env && docker compose up -d     # Postgres, Valkey, RustFS :9000, Mailpit :8025
cd backend-api && npm ci && npm run db:migrate && npm run db:seed && npm start   # API :3000
cd ../web-saas && npm ci && cp .env.example .env.local
npm run dev               # http://localhost:3001
```

Local sign-up needs email verification: start the API with `REQUIRE_EMAIL_VERIFICATION=false` or open the link in
Mailpit (`:8025`). The e2e run sets the former itself.

| Script | |
|---|---|
| `npm run check` | typecheck + Vitest + `next build` (what CI runs) |
| `npm run e2e` | Playwright against the real API (starts it and the built web app if they are not running) |
| `npm run gen:api` | regenerate `src/api/{generated,model,zod}` from `../backend-api/openapi.json` |
| `npm run vendor-kit` | replace the kit symlink with a real copy (see below) |

## Layout

```
src/app/(auth)/…          sign-in, sign-up, two-factor        src/app/onboarding   create / pick the organisation
src/app/(app)/…           projects, projects/[id], notifications (behind AppShell)
src/proxy.ts              session-cookie gate (Next 16 name for middleware)
src/api/                  fetcher.ts (Orval mutator), problem.ts, generated/ model/ zod/   ← generated, committed
src/lib/                  auth-client, permissions, money, problem-form, upload
src/components/           feature components; src/kit → components/web (symlink)
orval.config.ts   scripts/   e2e/
```

## API client (Orval)

`npm run gen:api` produces, per tag: TanStack Query v5 hooks (`useProjectsControllerListInfinite`, …), typed models,
**Zod schemas** (`src/api/zod`, used to validate the create form) and **MSW handlers** with faker data
(`*.msw.ts`, used by the tests). All calls go through `src/api/fetcher.ts`:

- `credentials: "include"` to `NEXT_PUBLIC_API_URL` (default `http://localhost:3000`);
- non-2xx `application/problem+json` → thrown `ProblemError` (`status`, `title`, `detail`, `requestId`,
  `errors[{path,message}]`, `fieldMessage(path)`); every hook's `error` is typed as it;
- `Idempotency-Key` (`crypto.randomUUID()`) added to every POST that doesn't send one. For retry-safe creates the
  create dialog holds one key per attempt and passes it via the hook's `request` option.

`src/lib/problem-form.ts` maps `errors[].path` (`budget.minor`) onto form fields; unmatched problems show as a form
message. Every operation in the backend contract has typed success and
problem responses, so all hooks are fully typed without patches.

**Lighter alternative:** `openapi-typescript` (types only) + `openapi-fetch` (typed `fetch`) give a ~2 KB client with
no codegen of hooks or mocks: `npx openapi-typescript ../backend-api/openapi.json -o src/api/schema.d.ts`, then
`createClient<paths>({ baseUrl, credentials: "include" })` and wrap calls in your own `useQuery`. Choose it for a few
endpoints or a non-React consumer; keep Orval when you want hooks, Zod and MSW mocks for free. Not wired here.

## Auth

Better Auth runs in the API (`/api/auth`); `src/lib/auth-client.ts` is `createAuthClient` with the organization,
two-factor, magic-link and passkey (`@better-auth/passkey/client`) plugins.

| Flow | Where |
|---|---|
| Email + password, magic link, passkey | `/sign-in` (honours `?next=`, same-origin paths only) |
| Sign-up, then "check your email" when verification is on | `/sign-up` |
| Organisation = tenant: `organization.create` then `organization.setActive` | `/onboarding` (AppShell sends users without an active org here) |
| TOTP second step | `/two-factor` (the client redirects there when 2FA is enabled) |

**Cookies, CORS, CSRF.** The session is an HttpOnly cookie set by the API. Browser → API calls are cross-origin
(`:3001` → `:3000`) but same-site, so `SameSite=Lax` cookies are sent; requests use `credentials: "include"` and the
API allows only `WEB_ORIGIN` (credentialed CORS, never `*`). Better Auth additionally checks `Origin` against its
trusted origins on state-changing requests (that is the CSRF defence; no token to forward). In production keep web
and API on one registrable domain (`app.example.com` / `api.example.com`), set the cookie `Domain` through Better
Auth's `advanced.crossSubDomainCookies`, and serve both over HTTPS (cookie gets the `__Secure-` prefix, which
`src/proxy.ts` accepts). `src/proxy.ts` only checks that the cookie exists, to avoid flashing protected pages; the
API validates the session on every request and is the real gate.

## Permissions

`GET /access/permissions` → `usePermissions().can("project:create")` (same wildcard rules as the server). The
projects page hides "New project" and swaps the empty-state action; notifications disable toggles. This is UX only:
the API enforces every permission, and a 403 `Problem` surfaces as an error toast/state.

## Uploads

Presign (`POST /files/uploads`) → browser `PUT` of the bytes straight to object storage → `POST /files/{id}/complete`
→ poll `GET /files/{id}` until `clean` (the worker scans, then writes 320/1024 WebP variants) → show the 1024 variant
through `GET /files/{id}/download?variant=1024`. The PUT goes cross-origin to the bucket, so the bucket needs a CORS
rule for the web origin: `same rule in your IaC. Files have no project link server-side yet, so the project page remembers its uploads in
`localStorage`.

## Kit components, presets, fonts

- `src/kit` → `../../components/web`. TypeScript `paths` (`tsconfig.json`) and Vitest aliases (`vitest.config.ts`) map
  the kit's `@/components/ui/*`, `@/components/<group>/*`, `@/lib/utils`, `@/hooks/*` imports into it; the app's own
  code uses `~/*` → `src/*`.
- A symlink resolves to the kit folder, where the kit's bare imports (`react`, `clsx`, …) would not be found. Vitest
  and `tsc` use `preserveSymlinks`; Next 16 (Turbopack) gets `turbopack.resolveAlias` entries pinning every
  dependency to this app's `node_modules`, plus `turbopack.root` widened to the kit root so tokens and fonts outside
  the app can be imported (`next.config.ts`, active only while `src/kit` is a symlink).
- `src/styles/globals.css` imports `tokens/dist/xfam.css`, `xfam.tailwind.css`, one preset
  (`themes/customer-portal.css`) and scans `src/kit` for classes. `<html data-preset="customer-portal">`; dark mode is
  `.dark` (next-themes). Fonts: DM Sans (the preset's face) and Inter (tabular figures for money) via
  `next/font/local` from `fonts/`.
- Only the kit imports this app uses are aliased. If you add a kit component from another group, add its path to
  `tsconfig.json` and `vitest.config.ts` (and its npm dependencies, pinned exactly).

**Re-palette (UI policy §10).** Never edit the kit's preset. Copy the closest preset (`admin-console`,
`mobile-consumer`, …) to `src/styles/<product>.css`, change its tokens (brand group, radius, density, type), point
`globals.css` and `data-preset` at it, and re-run the kit's contrast check (`node tokens/build-themes.mjs` against a
copy) before shipping. Layout is deliberately not a sidebar + KPI cards: a top bar, one reading column and
row-based lists. Change structure per product, not just colour.

## Standalone copy

```bash
cp -R starters/web-saas ~/Projects/my-app && cd ~/Projects/my-app
KIT_ROOT=~/Projects/engineering-kit scripts/vendor-kit.sh   # real src/kit + tokens, preset, fonts under src/
npm ci && npm run check
```

`vendor-kit.sh` copies `components/web` into `src/kit`, the tokens/preset/fonts into `src/styles/tokens` and
`src/fonts`, and re-points the relative imports in `globals.css` and `fonts.ts`. Afterwards `next.config.ts` skips the
symlink workarounds on its own. The kit components are then project code: adapt them there, never in the kit.

## Tests

- **Vitest + Testing Library + MSW** (`src/**/*.test.ts(x)`): the fetcher (problem parsing, idempotency header,
  credentials), the projects page (empty state, create with minor units + key, server field errors, permission-hidden
  create), the inbox (mark read, preferences). Handlers come from Orval's generated mocks.
- **Playwright** (`e2e/`): sign up → create org → create project → see it listed → upload a PNG → status `Clean` with
  the WebP variant rendered. Needs `docker compose up -d` in `starters/`. On a machine with an HTTP proxy export
  `NO_PROXY=localhost,127.0.0.1,::1` (the config also sets it).
