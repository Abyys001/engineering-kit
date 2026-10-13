# API contract and middleware

The NestJS API's **OpenAPI 3.1** document is the single contract. Clients are generated from it, never
hand-written. Implementation: `backend/http`, wired in `starters/backend-api`.

## Contract pipeline

1. **Schemas.** Controllers declare request and response shapes with Zod (`ApiZodBody`, `ApiZodQuery`,
   `ApiZodResponse`). The same schema validates at runtime (`ZodValidationPipe`) and becomes the OpenAPI
   schema (`z.toJSONSchema`, draft 2020-12; requests use the *input* shape, responses the *output* shape).
2. **Export.** `npm run openapi` writes `starters/backend-api/openapi.json`. Every operation gets a
   `default` → `application/problem+json` (`#/components/schemas/Problem`) response, so generated clients
   type errors.
3. **Clients:**
   - **Web, default:** [Orval](https://orval.dev) (MIT) generates TanStack Query hooks, Zod schemas and
     MSW mocks. Run it with `pnpm gen:api` / `npm run gen:api` in `starters/web-saas`.
   - **Web, lightweight:** `openapi-typescript` (types) + `openapi-fetch` (a typed `fetch` wrapper, ~6 kB),
     both MIT. Use it when a project wants no query layer or no codegen beyond types.
   - **Flutter:** a Dio client generated from the same file (`starters/flutter-app/tool/gen_api.sh`).
4. **CI:** regenerate and diff, so a stale client fails the build.

## Conventions

| Concern | Rule | Implementation |
|---|---|---|
| Errors | RFC 9457 `application/problem+json`: `type`, `title`, `status`, `detail`, `instance`, `requestId`, `errors[{path,message,code}]`. Unknown errors become a generic 500; details stay in the logs under `requestId` | `ProblemDetailsFilter` |
| Validation | 422 with field paths. Never trust client-side checks | `ZodValidationPipe` |
| Idempotency | `Idempotency-Key` (8–128 URL-safe chars) on POST/PATCH that create or charge. Replay → same status + body + `Idempotent-Replayed: true`; in flight → 409; same key + different body → 422; kept 24 h; scoped per user + route | `IdempotencyInterceptor` |
| Rate limits | Global per-IP limit in Valkey (shared across instances), stricter limits on auth routes (Better Auth). 429 is a problem too | `RedisThrottlerStorage` + `@nestjs/throttler` |
| Pagination | Keyset: `?before=<id>&limit=` → `{ items, nextCursor }`. UUID v7 ids are time-ordered | projects, notifications |
| Money | `{ minor: "<integer string>", currency: "EUR" }`. Never floats; strings keep int64 safe in JSON | `money()` columns |
| Correlation | `x-request-id` in and out; also in logs and problems | `backend/logging` |
| AuthZ | Every mutation goes through `@RequirePermission` **and** runs inside `withTenant` (RLS), so a missed check still can't cross tenants | `backend/authorization` |
| Webhooks (outbound) | `Webhook-Signature: t=<unix>,v1=<hex HMAC-SHA256(secret, "t.body")>`. Receivers verify the raw body, allow a 5-minute window, and compare in constant time | `signWebhook` / `verifyWebhook` |
| Webhooks (inbound) | Verify before parsing (`req.rawBody` is kept by the auth module's body parser), dedupe by event id, return 2xx fast, and process in a job | — |

## CORS and CSRF

- **Sessions are cookies** (Better Auth): `HttpOnly`, `SameSite=Lax`, and `Secure` when
  `BETTER_AUTH_URL` is https.
- **CORS:** credentialed requests only from an allow-list (`WEB_ORIGIN`, `EXTRA_ORIGINS`). Never `*`
  with credentials.
- **CSRF:** Better Auth checks `Origin` on its routes. API mutations take JSON bodies, so a cross-site
  form can't send them; a cross-site `fetch` needs a CORS preflight, which the allow-list rejects. Keep
  it that way: no state change on GET, and no `text/plain`/form endpoints that mutate.
- **Mobile:** no CORS. Add the app's origin (e.g. `kitapp://`) to `EXTRA_ORIGINS` so Better Auth accepts
  it, and use a cookie jar.
