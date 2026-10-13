# flutter-app starter (Flutter 3.47 · Riverpod 3 · go_router · Dio + retrofit · kit_ui)

A runnable mobile/web client for the [`backend-api`](../backend-api) starter: Better Auth cookie
sessions, workspaces (organization = tenant), projects with keyset pagination and money, file
upload (presign → PUT → complete → poll), notifications inbox, settings (theme, language). UI is
`kit_ui` (`mobile-consumer` preset, light + dark) with a pre-rendered 3D turntable on the
onboarding and empty states. Targets: Android, iOS, web (desktop: run `flutter create --platforms=linux,macos,windows .`).

## Run

```bash
cd starters && cp .env.example .env && docker compose up -d       # infra
cd backend-api && EXTRA_ORIGINS=kitapp://app npm start            # API on :3000 (see "Better Auth origin")
cd ../flutter-app && flutter pub get && flutter run               # emulator / simulator
flutter run -d chrome --web-port 3001                             # web (3001 = backend WEB_ORIGIN)
```

Demo login (after `npm run db:seed:demo`): `priya.shah@example.com` / `demo-password-123`.
The backend verifies email by default (mail lands in Mailpit, <http://localhost:8025>); set
`REQUIRE_EMAIL_VERIFICATION=false` to sign in right after sign-up.

| `--dart-define` | Default | Meaning |
|---|---|---|
| `API_URL` | `http://10.0.2.2:3000` on Android, `http://localhost:3000` elsewhere | Backend base URL, no trailing slash. A physical device needs your LAN IP. |
| `APP_ORIGIN` | `kitapp://app` | `Origin` header sent by native builds. |

## Better Auth origin (`EXTRA_ORIGINS`)

Better Auth rejects POSTs whose `Origin` is not a trusted origin. Browsers send their own origin
(web works with the backend's `WEB_ORIGIN`, `http://localhost:3001`, or add yours to
`EXTRA_ORIGINS`). Native apps send no Origin, so `ApiInterceptor` adds `APP_ORIGIN`; list the same
value in the backend env: `EXTRA_ORIGINS=kitapp://app` (comma-separated for several). Sessions are
cookies (the bearer plugin is not enabled): `dio_cookie_manager` + `PersistCookieJar` keep them on
disk, web uses `withCredentials`. Plain-http dev is allowed by a debug-only Android manifest
(`usesCleartextTraffic`) and iOS `NSAllowsLocalNetworking`; production must use https.

## API client

Generated from `../backend-api/openapi.json` with **swagger_parser** (pure Dart, no JVM) →
retrofit clients + `json_serializable` DTOs, committed in `lib/api/generated/`.

```bash
tool/gen_api.sh                 # prepare spec -> swagger_parser -> build_runner -> dart format
tool/gen_api.sh path/to/openapi.json
```

The backend spec types only `/projects` (inline) and leaves other 2xx bodies untyped.
`tool/openapi_overlay.json` names the shared shapes (`Money`, `Project`, …) and fills the gaps from
the controllers; `tool/prepare_spec.dart` merges it into `tool/.build/openapi.json`. Delete
overlay entries once the backend documents them. `build.yaml` sets `include_if_null: false` (the
backend's Zod schemas reject `"description": null`). Auth endpoints (`/api/auth/*`) are not in the
Nest spec; `AuthRepository` calls them directly.

Cross-cutting behaviour lives in `lib/core/network/api_interceptor.dart`:
`Origin`, `Idempotency-Key` (uuid v4 on every POST without one; the create-project sheet pins one
key per sheet so retries cannot duplicate), problem+json → `ProblemException` (also maps Better
Auth `{code,message}` and transport failures), and a reachability signal for the offline banner.

## Layout

```
lib/
  api/generated/        retrofit clients + DTOs (do not edit)
  core/                 config (Env), network (Dio, interceptor, cookies), router, providers
  features/<name>/      data/ (repositories, Riverpod controllers) · domain/ · presentation/
  l10n/                 app_en.arb, app_fa.arb (gen-l10n output committed)
test/                   interceptor, repositories, router redirects, widgets; integration/ is opt-in
tool/                   gen_api.sh, prepare_spec.dart, openapi_overlay.json, vendor-kit.sh
```

Layering follows `sources/mobile/flutter-riverpod-clean-architecture`: screens watch controllers
(`AsyncNotifier`), controllers call repositories, repositories wrap generated APIs and map DTOs to
domain models (`Money` from `kit_ui`, minor-unit strings converted with string arithmetic, never
`double`). go_router redirects come from one pure function, `authRedirect`, over the session
state: signed out → sign-in, no active workspace → workspace picker, ready → projects.

## kit_ui

Consumed as a path dependency while developing inside the kit:

```yaml
kit_ui:
  path: ../../components/flutter
```

To ship the app on its own, run `tool/vendor-kit.sh [path/to/components/flutter]`: it copies the
package to `packages/kit_ui`, rewrites the path and runs `flutter pub get`. Adapt the copy; never
edit the kit for one project. Fonts the preset needs (Inter, DM Sans, Vazirmatn) are bundled from
the kit `fonts/` into `assets/fonts/` (OFL, licence files alongside); the 3D frames are kit-original
renders copied from `assets/3d/renders/sequences/{laptop,plant-potted-b}` into `assets/3d/`.

## Locale and RTL

`en` and `fa` ship (`lib/l10n/*.arb`, `flutter gen-l10n` after edits). Settings → Language switches
at runtime (or follows the device); `fa` flips to RTL, uses Vazirmatn and Persian digits via
`kit_ui` (`MoneyText`, `AmountField`). The theme is rebuilt per locale because `buildXfamTheme`
picks fonts and line height from it. Add a language: new `app_xx.arb`, add the code to
`supportedLanguageCodes` and the settings menu.

## Verify

```bash
flutter analyze && flutter test                                   # unit + widget (offline)
flutter test test/integration --dart-define=INTEGRATION_API_URL=http://localhost:3000
```

The integration test needs `EXTRA_ORIGINS=kitapp://app` and `REQUIRE_EMAIL_VERIFICATION=false` on
the backend; it signs up a throwaway user and exercises workspace → project (+ idempotent replay,
422 field errors) → upload → inbox → sign-out. On a machine with an HTTP proxy, `flutter test`
needs `NO_PROXY=localhost,127.0.0.1,::1` (Dart ignores the `127.0.0.0/8` form).

## Notes

- The backend does not link files to projects, so the project screen lists uploads from the
  current session only.
- Riverpod 3 retries failed providers automatically; `main.dart` disables it (`retry: (_, _) => null`)
  because every error state has an explicit Retry button.
- Pinned in `pubspec.lock`; direct dependencies are all MIT/BSD-3 (see the kit catalog entry).
