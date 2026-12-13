# engineering-kit index

What exists in the kit. Machine-readable twin: [`catalog.json`](catalog.json). Rules: [`README.md`](README.md).

Lookup: promoted items below → [`sources/CURATION.md`](sources/CURATION.md) (best upstream candidate per need) → that source's `SOURCE.md` → its code. Projects never use `sources/` code directly; promote it first.

## Promoted items

### Backend (e-signature building blocks) — original code, strict-typed, tested with `node --test`
- **signing-tokens** `backend/signing-tokens` — hashed single-use signing links · **otp** `backend/otp` — HMAC'd codes, attempts, replay · **webhooks** `backend/webhooks` — Standard Webhooks signing, SSRF guard, backoff · **audit-log** `backend/audit-log` — per-contract hash chain + Postgres hardening · **contracts** `backend/contracts` — lifecycle state machine · **tenancy** `backend/tenancy` — tenant context, job payloads, tx-local tenant · **pdf** `backend/pdf` — relative field geometry ↔ PDF points
- **Use when:** building e-signature/contract/document workflow products. **Avoid when:** you need cryptographic PDF sealing (not included; see `backend/pdf/README.md`). Domain knowledge: `domains/e-signature/`. Research: `docs/research/contract-platform/`.

### Web components
- **signature-capture**, **field-overlay** `components/web/signing` · **contract-status-badge** `components/web/contract` · **typography** `components/web/typography` (Google Sans Flex, Google Sans, Vazirmatn — OFL-1.1, official google/fonts; read its README before shipping)

Record each further item under an area heading (Web components, Features, Backend, Mobile, AI, Starters, Patterns) in this shape:

```markdown
### <Name>
- **Purpose:** … · **Platform:** web | mobile | backend | ai
- **Path:** `components/web/<group>/<name>` · **Source:** <source> (<license>)
- **Depends on:** … · **Related:** …
- **Use when:** … · **Avoid when:** …
```

### Motion primitives
- **Purpose:** dependency-free React/Tailwind v4 motion kit — Reveal, AnimatedCounter, PointerSurface (glow/image shift), Magnetic, LiveRegion + card hover utilities · **Platform:** web
- **Path:** `components/web/motion/` · **Source:** kit-original (from SoftwareService)
- **Depends on:** react 19, tailwindcss 4 · **Related:** Animation snippets, Nexora brand icons
- **Use when:** marketing sites need premium, accessible hover/scroll motion without Motion/GSAP · **Avoid when:** the project already standardises on an animation library

### i18n (web)
- **Purpose:** typed message catalogs (`Shape`/`Paths` → missing key = type error), Persian/Jalali date + number formatting via Intl, digit-agnostic number parsing · **Platform:** web
- **Path:** `components/web/i18n/` · **Source:** kit-original (from Ritualift, 2026-11)
- **Depends on:** none (Intl, full ICU) · **Related:** Persian localization pack, `forms/calendar.tsx` (Jalali picker), `finance/amount-input.tsx`
- **Use when:** a web app needs fa/en (or more) with RTL and Jalali dates without a date or i18n library · **Avoid when:** the project already standardises on i18next/FormatJS — reuse only `format-fa.ts`/`digits.ts`

### Web components (XFAM design library)

Catalog with every component, example, RTL and dark support: [`docs/design-system/component-catalog.md`](docs/design-system/component-catalog.md). All validated together 2026-09-28 (TS strict, Vite build, Vitest 44/44).

#### UI primitives (shadcn/ui, Base UI)
- **Purpose:** 42 primitives (button with `loading`, badge tones, field, input-group, OTP, select, combobox, dialog, alert-dialog, sheet `start|end`, drawer, command, calendar, sidebar, table, chart, sonner…) restyled on the XFAM tokens, RTL logical properties · **Platform:** web
- **Path:** `components/web/ui/` · **Source:** shadcn/ui v4 Base UI registry (MIT, `ui/LICENSE-shadcn.txt`) · **Type:** component set · **Version:** kit 2026-09-28
- **Depends on:** `@base-ui/react` 1.8.0, `class-variance-authority`, `cmdk`, `sonner`, `react-day-picker` 10, `input-otp`, `vaul`, `recharts` 3, `tw-animate-css` · **Related:** Design tokens, all groups below
- **Use when:** any new React surface — copy per `ui/README.md` · **Avoid when:** a project already ships its own shadcn copy (diff, don't duplicate)

#### Finance components
- **Purpose:** Money / formatMoney, CurrencyFlag, AmountInput (Persian/Arabic digits → decimal string), CurrencySelect, CurrencyPair, RateCard / RateBoardRow, ExchangeCalculator, FeeBreakdown, PaymentSummary, Identifier (IBAN/card, masked, copy) · **Platform:** web
- **Path:** `components/web/finance/` · **Source:** kit-original · **License:** kit
- **Depends on:** `ui/`, `lucide-react`, `assets/flags/circle-flags` · **Related:** Flutter `kit_ui` finance widgets
- **Use when:** amounts, rates, currencies, bank identifiers · **Avoid when:** crypto order books (different precision model)

#### Workflow components
- **Purpose:** StatusBadge (generated status map), RequestProgress, Stepper, Timeline, ActivityFeed, SlaIndicator, ApprovalActions, ConfirmDialog (typed-phrase danger) · **Platform:** web
- **Path:** `components/web/workflow/` · **Source:** kit-original (timeline layout after Origin UI, MIT) · **License:** kit
- **Depends on:** `ui/`, `components/web/lib/xfam-status.ts` · **Related:** Design tokens `status`
- **Use when:** request lifecycles, review/approval queues · **Avoid when:** — 

#### Data display, feedback, forms, navigation, charts
- **Purpose:** DataTable (TanStack Table 8, selection/bulk/expand/density/URL-state adapter), KpiCard, DescriptionList · EmptyState, ErrorState, OfflineBanner, NotificationCenter · FileDropzone, OtpField, FormSection, useMultiStepForm, Calendar (single/range, Gregorian/Jalali) · MobileBottomNav, AccountSwitcher · RateSparkline · **Platform:** web
- **Path:** `components/web/{data-display,feedback,forms,navigation,charts}/` · **Source:** kit-original (table architecture after tablecn/Kiranism, MIT) · **License:** kit
- **Depends on:** `ui/`, `@tanstack/react-table` ^8.21.3, `recharts` · **Related:** `sources/web/tablecn`, `sources/web/data-table-filters` for advanced filters
- **Use when:** data-heavy staff/owner consoles, customer mobile web · **Avoid when:** virtualized 10k+ rows (add `@tanstack/react-virtual`)

#### Editor patterns
- **Purpose:** evaluation of dnd-kit / React Flow / react-grid-layout for the price-board template editor and website builder + `useHistory` undo/redo hook · **Platform:** web
- **Path:** `components/web/editor/` · **Source:** kit-original · **License:** kit
- **Use when:** starting a canvas/layout editor · **Avoid when:** —

### 3D and motion (web)

#### 3D components
- **Purpose:** `ModelViewer`, `ProductTurntable`, `FloatingObjects`, `IsoScene` (+ `ISO_LAYOUTS`: logistics yard, hotel lobby, retail store), `HdriStage`, `KitModel`, `Orbit`, `Icon3D` (CSS tilt, no WebGL), `LottiePlayer` · **Platform:** web
- **Path:** `components/web/3d/` · **Source:** kit-original · **Decision:** `docs/decisions/0002-3d-and-motion-runtime.md`
- **Depends on:** `three` 0.186.1, `@react-three/fiber` 9.8.1 (React `>=19 <19.4`), `lottie-web` 5.13.0; motion primitives · **Related:** 3D assets, pre-rendered 3D
- **Use when:** product, marketing and customer surfaces with a 3D direction · **Avoid when:** dense consoles; three.js (~275 kB gz) is lazy and gated, but one canvas per viewport on mobile

### Mobile

#### kit_ui visual widgets
- **Purpose:** `Icon3D` (tilt on hover/press), `HeroArtwork` (gentle float), `AnimatedIllustration` (pre-rendered frame sequences); all honour `MediaQuery.disableAnimations` · **Platform:** mobile
- **Path:** `components/flutter/lib/src/visual/` · **Source:** kit-original · **Depends on:** none beyond `kit_ui`

#### kit_ui (Flutter)
- **Purpose:** Material 3 theme from XFAM tokens (`buildXfamTheme`, `XfamBrand.fromSeed`), Lucide icon map with RTL mirroring, finance (MoneyText, AmountField, CurrencyPicker, RateCard, ExchangeCalculatorCard, IdentifierText…), workflow (StatusBadge, RequestProgress, WizardStepper, TimelineList, SlaIndicator, ApprovalActionBar, ConfirmSheet), forms (OtpField, DocumentPickerTile, IbanField), feedback (EmptyState, ErrorState, OfflineBanner, Skeleton), AdaptiveScaffold, bottom sheet · **Platform:** mobile
- **Path:** `components/flutter/` (package `kit_ui` 0.1.0) · **Source:** kit-original (analysis_options after flutter-structure, MIT) · **License:** kit
- **Depends on:** `intl` ^0.20, `flutter_svg` ^2.3, `lucide_icons_flutter` ^3.1 · **Related:** web finance/workflow components (same names and rules)
- **Use when:** XFAM customer and staff apps; any Riverpod/go_router app (widgets are state-agnostic) · **Avoid when:** —
- Validated 2026-09-28: `flutter analyze` 0 issues, `flutter test` 30/30.

### Tokens

#### XFAM design tokens
- **Purpose:** DTCG tokens — type scale 32…11, line-height 1.4 Latin / 1.6 RTL, 4pt spacing, radius 8/12/20/full, light + dark semantic colours, one tenant `brand` group, fixed success/warning/danger/info, market up/down, 20-status mapping (tone, Lucide icon, actor, phase) · **Platform:** web | mobile
- **Path:** `tokens/xfam-tokens.json` + `tokens/build.mjs` → `tokens/dist/xfam.css`, `xfam.tailwind.css`, `components/web/lib/xfam-status.ts`, `components/flutter/lib/src/tokens/xfam_tokens.dart` · **Source:** kit-original · **Version:** 1.0.0
- **Depends on:** Node ≥ 20 (build), `dart` (formats the Dart output) · **Related:** `docs/design-system/`
- **Use when:** XFAM surfaces · **Avoid when:** another product — copy and re-palette (UI policy §10)

#### Design presets
- **Purpose:** 7 panel presets — admin-console, ops-dense, customer-portal, mobile-consumer, marketing, kiosk-pos, price-board — swapping neutrals, brand, radius, density (`--spacing`), type pairing and shadows; AA-checked in both modes; web `[data-preset]` CSS + Flutter `XfamPresets` · **Platform:** web | mobile
- **Path:** `tokens/themes/*.json` → `tokens/dist/themes/`, `components/flutter/lib/src/tokens/xfam_presets.dart` · **Docs:** `docs/design-system/presets.md`, screens in `docs/design-system/showcase/screens/`
- **Related:** domain presets `domains/<domain>/DESIGN-PRESET.md` (from `domains/design-presets.json`, `tools/kb.py design <domain>`)
- **Use when:** starting any panel; pick per role · **Avoid when:** shipping unchanged for a branded product — copy and re-palette (UI policy §10)

### Fonts

Registry: [`fonts/README.md`](fonts/README.md).

- **Vazirmatn** 33.003 · `fonts/vazirmatn/` · OFL-1.1 · web + mobile · Persian/Arabic UI, price boards
- **Inter** 4.1 · `fonts/inter/` · OFL-1.1 · web + mobile · Latin UI, tabular numbers
- **IBM Plex Sans Arabic** 1.1.0 · `fonts/ibm-plex-sans-arabic/` · OFL-1.1 · web + mobile · Arabic alternative
- **JetBrains Mono** 2.211 · `fonts/jetbrains-mono/` · OFL-1.1 · web + mobile · identifiers, data cells
- **DM Sans** variable (opsz+wght) · `fonts/dm-sans/` · OFL-1.1 · web + mobile · marketing body text (SoftwareService)
- **Boldonse** 400 · `fonts/boldonse/` · OFL-1.1 · web + mobile · display headings (SoftwareService)
- **Silkscreen** 400 · `fonts/silkscreen/` · OFL-1.1 · web + mobile · pixel accents (SoftwareService)

### Documentation

#### Design system docs
- **Purpose:** typography, RTL, web and mobile conventions, component catalog, asset catalog, licensing (approved/rejected/needs review), acquisition report · **Platform:** web | mobile
- **Path:** `docs/design-system/` · **Source:** kit-original

#### Persian localization pack
- **Purpose:** Persian UX writing guide (voice, anti-calque rules, ZWNJ/ی/ک typography), approved UI terminology, fitness glossary with exercise names, Jalali/digit policy + Intl pitfalls · **Platform:** web | mobile
- **Path:** `docs/localization/persian/` · **Source:** kit-original (from Ritualift, 2026-11)
- **Depends on:** — · **Related:** i18n (web), Design system docs (`rtl.md`), Fonts (`fonts/persian/`)
- **Use when:** any product ships Persian copy · **Avoid when:** —

### Assets

Visual asset library: [`assets/README.md`](assets/README.md) for layout and licence summary.

#### Icon library
- **Purpose:** outline icons across 11 use-case categories (industries, services, technology, business, ai, cloud, security, ecommerce, mobile, analytics, automation) · **Platform:** web | mobile
- **Path:** `assets/icons/<category>/` (incl. `finance/`) · **Source:** Tabler Icons `tabler-*` 3.48.0 + Phosphor Icons `ph-*` 2.1.1 (MIT); `assets/icons/nexora/` and `assets/icons/lucide/` are separate sets
- **Depends on:** none · **Related:** Illustration set, Decorative graphics
- **Use when:** a themeable (`currentColor`) SVG icon is needed for a specific domain/category · **Avoid when:** the project already has an icon set installed (e.g. lucide via shadcn/ui) — don't mix icon families in one UI

#### Lucide icons
- **Purpose:** 151 Lucide SVGs curated for financial/exchange UI; the primary icon family for XFAM (file name = Lucide name, same in `lucide-react` and `lucide_icons_flutter`) · **Platform:** web | mobile
- **Path:** `assets/icons/lucide/` · **Source:** `lucide-static` 1.48.0 (ISC, `lucide/LICENSE`)
- **Depends on:** none · **Related:** Icon library (`assets/icons/finance/ph-*` fills Lucide's gaps), icon-role map in `docs/design-system/README.md`
- **Use when:** XFAM or any Lucide-based UI (shadcn default) · **Avoid when:** a project standardised on Tabler — don't mix families

#### Circle flags
- **Purpose:** 41 circular flags + `currencies.json` (33 ISO 4217 → flag, display minor units) for currencies, pairs, country selectors · **Platform:** web | mobile
- **Path:** `assets/flags/circle-flags/` · **Source:** `circle-flags` 2.8.3 (MIT, `LICENSE.md`)
- **Depends on:** none (`flutter_svg` in Flutter) · **Related:** finance components
- **Use when:** currency/country display · **Avoid when:** a flag is the only label — always show the ISO code too

#### Nexora brand icons
- **Purpose:** 42 original animated icons (26 industries, 16 services) on a 48px/2px-stroke grid with a shared motion vocabulary (`i-pulse`, `i-flow`, `i-scan`…) · **Platform:** web
- **Path:** `assets/icons/nexora/` (`generate-icons.mjs` → SVGs, `build-tsx.mjs` → React, `icons.css`, `preview.html`) · **Source:** kit-original
- **Use when:** a site needs industry/service icons that animate on hover · **Avoid when:** another brand needs its own look; fork the generator

#### Illustration set
- **Purpose:** original SVG scene illustrations (mockups, network/server/pipeline art) for empty states, marketing sections, onboarding · **Platform:** web | mobile
- **Path:** `assets/illustrations/<services|industries|ai|cloud|business>/` · **Source:** kit-original (same licence as the kit)
- **Depends on:** none · **Related:** Icon library, Decorative graphics
- **Use when:** a hero/empty-state/section needs a simple flat illustration that themes via `currentColor`/`--accent` · **Avoid when:** the product needs a distinctive custom illustration style — adapt, don't ship as-is on a marketing hero

#### Decorative graphics
- **Purpose:** tileable patterns, mesh gradients + `gradients.css` utilities, abstract shapes, and larger background scenes · **Platform:** web | mobile
- **Path:** `assets/decorative/{patterns,gradients,shapes,backgrounds}/` · **Source:** kit-original (same licence as the kit)
- **Depends on:** none · **Related:** Illustration set, Animation snippets
- **Use when:** a section background, card accent, or empty-space filler is needed without commissioning custom art · **Avoid when:** a product's design system calls for photography or 3D render backgrounds instead

#### Animation snippets
- **Purpose:** small self-contained CSS/SVG animations (pulse ring, spinner, typing caret, shimmer, gradient border sweep, count-up, focus pulse, button press), all `prefers-reduced-motion`-aware. No Lottie files; selection process in `assets/animations/lottie/README.md` · **Platform:** web | mobile
- **Path:** `assets/animations/{icons,cards,backgrounds,interactions}/` · **Source:** kit-original (same licence as the kit)
- **Depends on:** none · **Related:** Decorative graphics
- **Use when:** a loading/attention/feedback micro-interaction is needed without pulling in an animation library · **Avoid when:** the interaction needs physics/gesture response — use `motion-framer` or `react-spring-physics` instead

#### Brand logos
- **Purpose:** third-party technology/integration/platform brand logos for "built with" or "integrates with" sections · **Platform:** web | mobile
- **Path:** `assets/logos/{technology,integrations,platforms}/` · **Source:** Simple Icons `si-*` (CC0-1.0 for the SVG data; brand marks stay the owners' trademarks)
- **Depends on:** none · **Related:** Icon library
- **Use when:** listing which stacks/services a product works with · **Avoid when:** the use implies endorsement/sponsorship by the brand — check that brand's guidelines first; `openai`/`amazonwebservices`/`microsoftazure`/`salesforce`/`slack`/`twilio` are not available in this set (removed upstream) and must be sourced from the brand directly if needed

#### HDRI library
- **Purpose:** 10 environment maps (studio ×4, daylight, overcast, dusk, dawn, interior ×2): 1K `.exr`/`.hdr` + 512 px AVIF previews; 2K restorable · **Platform:** web | mobile
- **Path:** `assets/3d/hdri/` · **Source:** Poly Haven (CC0-1.0)
- **Depends on:** three `EXRLoader` / `HDRLoader` · **Related:** PBR materials, photoreal models, asset pipeline
- **Use when:** lighting a 3D hero, model viewer or 3D-icon render · **Avoid when:** the design direction has no 3D

#### PBR materials
- **Purpose:** 20 tiling materials (concrete, plaster, woods, metals, fabrics, leather, marble, terrazzo, tiles, brick, asphalt, plastic, rubber, cork, paper) as colour + normal (GL) + ARM, 1K WebP · **Platform:** web | mobile
- **Path:** `assets/3d/materials/<name>/` · **Source:** Poly Haven + ambientCG (CC0-1.0)
- **Use when:** floors, walls and surfaces in 3D scenes · **Avoid when:** UI backgrounds — use decorative generators

#### 3D models (photoreal + stylised)
- **Purpose:** 16 photoreal props (laptop, desk, lamps, plants, camera, TV, food…) and low-poly packs: 8 Kenney (vehicles, roads, commercial, industrial, factory, furniture, food, mini-market), 6 Quaternius (sushi restaurant, rigged animated men/women with idle/run/sit clips, simple buildings, stylized nature), 3 KayKit (restaurant, city builder, furniture). All meshopt + WebP, props ≤ 300 kB (characters marked hero ≤ 1.5 MB) · **Platform:** web | mobile
- **Path:** `assets/3d/models/{photoreal,stylized/<vendor>/<pack>}/` · **Source:** Poly Haven, Kenney, Quaternius, KayKit (CC0-1.0, licence read from each pack or its official page)
- **Depends on:** three `GLTFLoader` + `MeshoptDecoder` · **Related:** HDRI library
- **Use when:** isometric domain scenes, 3D heroes, pre-rendered illustrations · **Avoid when:** runtime 3D on low-end mobile — ship pre-rendered images

#### 3D icons (3dicons + Fluent Emoji)
- **Purpose:** 116 3dicons × clay/colour and 92 Fluent Emoji 3D renders (grouped by use: feedback, empty-states, onboarding, domain), all `<name>-{128,256}.{avif,webp}` with thumbhash; render with `Icon3D` (web/Flutter) · **Platform:** web | mobile
- **Path:** `assets/icons-3d/{3dicons,fluent-emoji}/` · **Source:** 3dicons (CC0); Microsoft Fluent Emoji @`1ffb34c` (MIT, keep `LICENSE.txt`)
- **Use when:** success/error feedback, empty states, onboarding, reactions · **Avoid when:** inline in buttons or tables (the flat family owns those)

#### People illustrations (Open Doodles, Open Peeps, Humaaans scenes)
- **Purpose:** 31 doodles + 93 peeps + 5 Humaaans scenes (SVG); colours exposed as `--illustration-ink` / `--illustration-paper` / `--illustration-accent(-shade)` with original fallbacks · **Platform:** web | mobile
- **Path:** `assets/illustrations/people/{doodles,peeps,humaaans-scenes}/` · **Source:** Pablo Stanley (CC0-1.0)
- **Use when:** empty states, onboarding, friendly marketing · **Avoid when:** formal finance/healthcare surfaces

#### Decorative generators
- **Purpose:** seeded offline SVG backgrounds — mesh gradient, grain, topographic contours, isometric grid, blobs — from a token palette; same seed → identical file · **Platform:** web | mobile
- **Path:** `assets/decorative/generators/generate.mjs` (+ samples in `generated-samples/`) · **Source:** kit-original
- **Use when:** a product needs unique, reproducible backgrounds · **Avoid when:** data-dense screens (UI policy §7)

#### Pre-rendered 3D
- **Purpose:** posters (21 models, 320/640 AVIF+WebP), isometric scene renders (3 layouts) and 24-frame turntable sequences (laptop, plant, coffee cart) · **Platform:** web | mobile
- **Path:** `assets/3d/renders/{posters,scenes,sequences}/` · **Source:** kit-original, rendered from CC0 kit models by `docs/design-system/showcase/scripts/render-posters.mjs`
- **Use when:** posters for web 3D components; Flutter turntables; static 3D art · **Avoid when:** —

#### Link-only sources
Unsplash, Pexels, Pixabay, unDraw, LottieFiles, Remix Icon, illlustrations.co premium, CC-BY 3D models: usable per file inside one project, never vendored. Reasons and rules: [`assets/LINK-ONLY.md`](assets/LINK-ONLY.md). Icon families: [`docs/design-system/icon-families.md`](docs/design-system/icon-families.md).

### Backend (NestJS 12 · Drizzle · PostgreSQL 18 · Valkey) — decision `docs/decisions/0003-backend-stack.md`

| Module | Purpose | Path |
|---|---|---|
| database | `DB` (app_user, RLS) / `DB_ADMIN`; UUID v7, tenant, timestamps, soft delete, money columns; `withTenant`; outbox | `backend/database/` |
| logging | pino JSON logs, validated `x-request-id`, redaction, OTel ids | `backend/logging/` |
| http | RFC 9457 problems, Zod validation + OpenAPI 3.1 schemas, `Idempotency-Key`, Redis rate-limit storage, webhook signing | `backend/http/` |
| authentication | Better Auth 1.7: email/password, magic link, passkeys, 2FA, organizations (= tenants), OAuth | `backend/authentication/` |
| permissions | roles → `resource:action` per tenant (system templates + tenant overrides) | `backend/permissions/` |
| authorization | `@RequirePermission`, `PermissionGuard`, `@Tenant()`, `can()`, `/access/*` (Refine-compatible) | `backend/authorization/` |
| jobs | BullMQ typed jobs, retries, DLQs, outbox relay | `backend/jobs/` |
| file-storage | presigned S3 upload → scan hook → WebP variants → presigned download | `backend/file-storage/` |
| notifications | Novu-style workflows/messages/preferences, in-app inbox, React Email, push interface | `backend/notifications/` |
| audit-log | per-tenant hash chain, verify endpoint | `backend/audit-log/` |

- **Use when:** any product API. Copy via `starters/backend-api` (`scripts/vendor-kit.sh`) · **Tests:** 28 unit + 12 e2e (RLS isolation, idempotency, audit tamper, outbox→mail, S3 uploads)
- **Patterns:** `patterns/api/` (contract, Orval/openapi-typescript, CORS/CSRF, webhooks), `patterns/database/` (conventions, RLS, migrations, seeds + verified SQL recipes: RLS, outbox, audit trigger, pgvector, full-text, replicas), `patterns/architecture/`, `patterns/infrastructure/` (compose, Docker, CI template)

### Starters

#### backend-api
- **Purpose:** runnable NestJS API wiring every backend module + example `projects` resource; `openapi.json` contract; migrations with RLS; system + demo seeds from `knowledge/synthetic-examples` · **Path:** `starters/backend-api/`
- **Infra:** `starters/docker-compose.yml` — Postgres 18 + pgvector (:5442), Valkey (:6380), RustFS S3 (:9000), Mailpit (:8025)

#### web-saas
- **Purpose:** Next.js 16 app on the kit backend: Better Auth (email/password, magic link, passkey, 2FA), organisation onboarding, permission-aware projects CRUD (money input, idempotent create), presigned uploads → clean → WebP variant, notifications inbox + preferences; kit `ui/` components via `src/kit` symlink; `customer-portal` preset; Orval client (TanStack Query + Zod + MSW) generated from `openapi.json` · **Path:** `starters/web-saas/`
- **Tests:** 15 Vitest (MSW) + Playwright e2e against the real API · **LCP:** sign-in 1.7 s (devtools throttled mobile) / 2.4 s (simulated)

#### flutter-app
- **Purpose:** Flutter 3.47 app: Riverpod 3, go_router 18, Dio + retrofit generated by `swagger_parser` (no JVM) from `openapi.json`, cookie sessions, organisations, projects with pagination + money, uploads, inbox, fa/en RTL; `kit_ui` path dependency with `XfamPresets.mobileConsumer`; pre-rendered 3D turntables · **Path:** `starters/flutter-app/`
- **Tests:** `flutter analyze` 0 issues, 40 tests (+1 integration test against the live API)

#### ai-service
- **Purpose:** FastAPI + PydanticAI + pgvector RAG service: ingest → chunk → embed, hybrid search (HNSW cosine + `tsvector`, RRF), `/chat` with cited answers and SSE streaming; RLS per tenant (`ai_user`), Better Auth session forwarding or service token; `AI_MOCK_MODE` for offline tests · **Path:** `starters/ai-service/`
- **Tests:** 22 offline (pytest) incl. tenant isolation via API and SQL · **Run:** `docker compose --profile ai up -d --build` or venv (README)

### Tools

#### Showcase harness
- **Purpose:** Vite + React 19 app that typechecks (strict), tests (Vitest), builds and e2e-tests (Playwright, WebGL via SwiftShader) all of `components/web` through `src/kit`; renders 3D posters; hosts the design-preset showcase · **Platform:** dev
- **Path:** `docs/design-system/showcase/` · **Use when:** any change to `components/web` (`npm run check`, `npm run e2e`)

#### Asset pipeline
- **Purpose:** ingest, optimise (glTF meshopt/WebP, AVIF/WebP ladders, svgo, HDR previews, ARM packing), pin and restore assets; budget and GLB validity checks · **Platform:** dev
- **Path:** `tools/assets/` (see its README) · **Source:** kit-original
- **Depends on:** `@gltf-transform/*` 4.5.1, `sharp` 0.35.5, `svgo` 4.1.0, `meshoptimizer` 1.3.0, `thumbhash` 0.1.1, `gltf-validator` (devDependencies) · **Use when:** adding any asset to the kit · **Avoid when:** runtime use

## Sources

Status: **extraction-safe** — copy and adapt, keep the notice · **reference-only** — learn from it, don't copy · **REVIEW_REQUIRED** — licensing issue, don't extract. Details in each `SOURCE.md`.

The `source/` clones are git-ignored. On a fresh checkout, restore them from the pinned revisions in [`sources/MANIFEST.json`](sources/MANIFEST.json) with `tools/fetch-sources.sh`. Sources under `sources/domains/` back the per-industry knowledge in [`domains/INDEX.md`](domains/INDEX.md).

| Source | Path | License | Status | Best for |
|---|---|---|---|---|
| shadcn/ui | `sources/web/shadcn-ui` | MIT | extraction-safe | Canonical primitives and blocks (sidebar, dashboard, auth, data table) in Base UI, Radix, and React Aria flavors |
| Origin UI | `sources/web/originui` | MIT | extraction-safe | 599 app components beyond shadcn: date/time, event calendar, file upload, timeline, stepper, tree, navbar pieces (stale fork) |
| Cult UI | `sources/web/cult-ui` | MIT | extraction-safe | Distinctive cards, shader heroes, dock and dynamic-island controls |
| Kokonut UI | `sources/web/kokonutui` | MIT | extraction-safe | Polished SaaS cards, AI prompt input, navbar and toolbar, file upload |
| React Bits | `sources/web/reactbits` | MIT + Commons Clause | REVIEW_REQUIRED | Backgrounds, text and scroll animation — inspiration only; the clause forbids redistribution in a kit |
| Tremor | `sources/dashboards/tremor` | Apache-2.0 | extraction-safe | Charts and data viz (React 18 + Recharts 2 — port before use) |
| next-shadcn-dashboard | `sources/dashboards/next-shadcn-dashboard` | MIT + README footer-credit ask | REVIEW_REQUIRED | App shell, five table styles, auth screens — reference unless the credit is accepted |
| Kiranism dashboard starter | `sources/dashboards/kiranism-dashboard-starter` | MIT | extraction-safe | Web SaaS architecture: feature folders, URL-state tables, TanStack Form, kbar (Clerk-coupled auth) |
| shadcn chatbot template | `sources/ai/shadcn-chatbot-template` | MIT | extraction-safe | Chat UI: typed message parts, tool calls, citations, questionnaire |
| Vercel chatbot | `sources/ai/vercel-chatbot` | Apache-2.0 | extraction-safe | Drizzle schema and migrations, AI Elements, artifacts, Playwright e2e |
| NestJS starter | `sources/backend/nestjs-starter` | MIT | extraction-safe | NestJS plumbing: pino logging, error envelope, JWT + RBAC, BullMQ, health, Swagger (Prisma — don't copy) |
| FastAPI full-stack template | `sources/backend/fastapi-full-stack-template` | MIT | extraction-safe | FastAPI settings, JWT, DI, Alembic, Docker, CI (SQLModel — don't copy; Python 3.14) |
| flutter-structure | `sources/mobile/flutter-structure` | MIT | extraction-safe | Flutter starter: go_router shell, Riverpod MVVM + repository, Dio, secure storage, widget kit |
| shadcn registry template | `sources/registries/shadcn-registry-template` | none | REVIEW_REQUIRED | Layout reference for a future `@siavash/*` registry |
| Agent Elements | `sources/ai/agent-elements` | MIT | extraction-safe | Base UI agent UI: chat shell, tool-call cards (bash, edit + diff, plan, MCP), input bar, model picker |
| assistant-ui | `sources/ai/assistant-ui` | MIT | extraction-safe | Headless thread/composer primitives, runtime adapters, generative UI, approval flows (Radix — port) |
| OpenTerminal | `sources/dashboards/openterminal` | MIT | extraction-safe | Dense widget workspace (react-grid-layout), command palette, pro charting |
| NextCRM | `sources/dashboards/nextcrm` | MIT | extraction-safe | CRM domain model, audit timeline, activity feed, pipeline kanban (Prisma, Radix) |
| BoxyHQ SaaS Starter Kit | `sources/dashboards/boxyhq-saas-starter` | Apache-2.0 | extraction-safe | Team multi-tenancy, invites, RBAC, API keys, webhooks, Stripe, SSO/SCIM patterns |
| FastAPI Best Architecture | `sources/backend/fastapi-best-architecture` | MIT | extraction-safe | Layered FastAPI + async SQLAlchemy 2 + Alembic, RBAC admin |
| Flutter Riverpod Clean Architecture | `sources/mobile/flutter-riverpod-clean-architecture` | MIT | extraction-safe | Riverpod + go_router feature slices, Dio, storage, widget kit |
| Workflow Builder | `sources/web/workflowbuilder` | Apache-2.0 | extraction-safe | React Flow workflow editor on Base UI, execution engine, design tokens |
| Data Table Filters | `sources/web/data-table-filters` | MIT | extraction-safe | Table-agnostic filter DSL, filter command palette, row sheet, AI filters (Radix) |
| tablecn | `sources/web/tablecn` | MIT | extraction-safe | Base UI + TanStack Table v9 data table, Linear-style filters, action bar, data grid |
| Accessible dnd-kit Kanban | `sources/web/dnd-kanban` | MIT | extraction-safe | Keyboard-accessible kanban logic (stale versions — port logic) |
| Shadcn Space | `sources/web/shadcnspace` | MIT | extraction-safe | Base UI marketing and dashboard blocks |
| Magic UI | `sources/web/magicui` | MIT | extraction-safe | Functional micro-interactions: number ticker, animated list, reveals, progress |
| Schedule-X | `sources/web/schedule-x` | MIT (core; premium plugins absent) | extraction-safe | Calendar/scheduler core, recurrence, ICS, shadcn theme |
| Full-Stack AI Agent Template | `sources/ai/full-stack-ai-agent-template` | MIT | extraction-safe | PydanticAI agents + tools, RAG on pgvector, WebSocket streaming, observability (fills the Python AI gap) |
| Refine | `sources/dashboards/refine` | MIT | extraction-safe | Headless data, access-control, audit-log, and live provider contracts |
| Blnk | `sources/domains/blnk` | Apache-2.0 | reference-only | Double-entry ledger model: ledgers, balances with inflight/queued, accounts, transactions, reconciliation |
| Chatwoot | `sources/domains/chatwoot` | MIT (core); enterprise/ separately licensed | extraction-safe | Support domain model: conversations, inboxes/teams, 12 channels, knowledge base, macros, automation rules, CSAT |
| Fleetbase | `sources/domains/fleetbase` | AGPL-3.0 | reference-only | Fleet and dispatch schema via the repo's own generated ERD (orders, payloads, waypoints, proof of delivery) |
| Frappe Hospitality | `sources/domains/frappe-hospitality` | GPL-3.0 | reference-only | Restaurant and hotel entity models and reservation lifecycles (domain knowledge only — GPL-3.0) |
| InvenTree | `sources/domains/inventree` | MIT | reference-only | Parts, BOMs, stock with serial/batch, build orders, order status enums, quality inspection |
| Kanboard | `sources/domains/kanboard` | MIT | reference-only | Deliberately simple task/subtask model — the second independent project-management implementation |
| Karrio | `sources/domains/karrio` | LGPL-3.0 | reference-only | Multi-carrier shipment/rate/label/tracking model and status enums |
| Medplum | `sources/domains/medplum` | Apache-2.0 | extraction-safe | FHIR R4 definitions, healthcare React components, synthetic FHIR records, patient-portal reference apps |
| Odoo (mrp addon) | `sources/domains/odoo-mrp` | LGPL-3.0 | reference-only | Production orders with state machine, BOMs, routings and work centers (addons/mrp only) |
| Plane | `sources/domains/plane` | AGPL-3.0-only | reference-only | Project-management model: workspaces, grouped issue states, issues, cycles, modules |
