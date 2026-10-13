# http (contract layer: errors, validation, idempotency, rate limits, webhooks)

| Export | Purpose |
|---|---|
| `ProblemDetailsFilter`, `toProblem` | Every error leaves as RFC 9457 `application/problem+json` (+ `requestId`); unknown errors → generic 500 |
| `ZodValidationPipe`, `ApiZodBody`, `ApiZodResponse`, `ApiZodQuery` | Zod 4 validation (422 with field paths) and OpenAPI 3.1 schemas from the same Zod definitions |
| `IdempotencyInterceptor` | `Idempotency-Key` on POST/PATCH: replay (`Idempotent-Replayed: true`), 409 while in flight, 422 on payload mismatch |
| `RedisThrottlerStorage` | Shared rate limits for `@nestjs/throttler` across instances (atomic Lua) |
| `signWebhook`, `verifyWebhook` | `Webhook-Signature: t=…,v1=…` HMAC-SHA256 over the raw body, 5-minute replay window, constant-time compare |
| `RedisModule.forRoot(url)` | Shared Valkey/Redis client (`REDIS`) |

The contract approach (OpenAPI 3.1 as the single source → Orval / openapi-typescript clients) and the
CORS/CSRF guidance are in `patterns/api/README.md`.
