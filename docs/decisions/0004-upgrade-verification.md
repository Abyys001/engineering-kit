# 0004 — Upgrade verification (Phases 0–5)

- **Date:** 2026-10-13
- **Status:** accepted
- **Scope:** the asset, design and full-stack upgrade

## Results

| Area | Check | Result |
|---|---|---|
| Kit | `tools/inventory.py --check`, `tools/license-audit.py`, `tools/design_presets.py --check`, `tools/assets/fetch-assets.py --verify`, `check-budget.py` | All pass, including on a clean copy of the tracked files. Licence audit: 79 folders, 0 failures. 2,669 committed asset files hash-verified. 50.2 / 60 MiB |
| Assets | `check-glb.mjs` | 969 GLBs: Khronos validator 0 errors, all decode (meshopt) |
| Tokens | `build.mjs`, `build-themes.mjs` | Base + 7 presets × 2 modes, every text/background pair ≥ WCAG AA; fonts only from `fonts/` |
| Web components | `docs/design-system/showcase`: `tsc` strict (+ `noUncheckedIndexedAccess`), Vitest, `vite build`, Playwright | 0 errors · 88/88 · build ok · 10/10 (WebGL mount, reduced motion keeps posters, 3D icon snapshot, 7 presets) |
| Flutter `kit_ui` | `flutter analyze`, `flutter test` | 0 issues · 37/37 |
| backend-api | strict typecheck, unit, e2e against Postgres 18 / Valkey / RustFS / Mailpit | 0 errors · 28/28 · 12/12. OpenAPI 3.1: every operation has typed success + problem responses |
| web-saas | `npm run check` (tsc, Vitest + MSW, `next build`), Playwright vs real API | 15/15 · build ok · 1/1 (sign-up → org → project → upload → clean) |
| flutter-app | `flutter analyze`, `flutter test`, integration test vs real API | 0 issues · 40/40 (+1 integration passed) · `build web` + `build apk --debug` ok |
| ai-service | pytest (offline, `AI_MOCK_MODE`), container smoke | 22/22 · image builds (non-root), `/health` ok, 401 problem+json |

## Lighthouse (mobile)

| Page | Throttling | LCP | TBT | Notes |
|---|---|---|---|---|
| web-saas `/sign-in` | devtools (slow 4G, 4× CPU) | **1.7 s** | 100 ms | Perf 0.98. Was 3.1 s: `useSearchParams()` made Next skip server rendering of the whole page. The page now reads `searchParams` on the server |
| web-saas `/sign-in` | simulated | **2.4 s** | 130 ms | Perf 0.97, a11y 1.0 |
| web-saas `/sign-up` | devtools | **1.5 s** | 140 ms | Perf 0.98 |
| showcase `#/3d` | simulated | **2.1–2.3 s** | 4.6–11.9 s | LCP meets the target with 3D lazy-loaded. The initial bundle has no three.js (27 kB + 69 kB gz React; three.js is a 272 kB gz lazy chunk). TBT comes from SwiftShader *software* WebGL in this headless environment (PMREM/model decode on CPU) and must be re-measured on a real GPU device. Mitigations shipped: poster-first, IntersectionObserver + idle-time mount, pause off-screen |
| showcase preset pages | simulated | 2.6–3.3 s | ≤ 70 ms | The showcase is a client-rendered dev harness that ships every preset's CSS. It isn't a product page; product pages are measured on web-saas |

## Open items (owner decisions or later work)

1. **3D TBT on real devices:** measure `ModelViewer`/`IsoScene` on a mid-range Android phone with GPU.
   Keep one animated canvas per viewport on mobile.
2. **File scanning:** `NoopScanner` passes every upload. Wire ClamAV or a cloud scanner before production.
3. **Files ↔ projects:** files carry no `project_id` yet, so the starters remember uploads client-side.
   Add a relation when a product needs it.
4. **Push channel:** interface only. FCM/APNs/Web Push per product.
5. **Not downloaded (email checkout):** the Humaaans full library and 3dicons 2400 px sources sit behind
   Gumroad checkouts that need an email address. The kit has the CC0 site assets; the owner can download
   the zips if wanted.
6. **Unchanged empty scaffolds:** `features/`, `mobile/`, `ai/` weren't in this upgrade's scope.
   `starters/*` and `backend/*` now cover most of what they'd hold.
7. **`tools/kb.py validate`:** 64 pre-existing errors from domain metadata drifting against which
   upstream clones are on disk (`on_disk`/unverified paths). These were there before this upgrade and are
   unrelated to it.
