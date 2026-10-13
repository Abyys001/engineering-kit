# logging (pino + correlation id + redaction + OpenTelemetry)

`LoggingModule.forRoot({ level })` wraps `nestjs-pino`. Use it with `app.useLogger(app.get(Logger))`.

- **Correlation id:** an inbound `x-request-id` (validated), else the `traceparent` trace id, else a UUID.
  It's echoed as `x-request-id`, on every log line as `req.id`, and in problem responses.
- **Redaction:** `REDACT_PATHS` covers auth headers, cookies, passwords, tokens, OTP codes, card numbers
  and IBANs. Extend it per project; never shorten it.
- **OpenTelemetry:** when a span is active, `trace_id`/`span_id` are added. Register the OTel SDK in the
  app's entry point (`@opentelemetry/sdk-node`) to turn tracing on; this module only reads the API.
- **Health:** `GET /health` isn't access-logged.

Promoted from `sources/backend/nestjs-starter` (MIT): the pino/correlation pattern, re-implemented for
Nest 12 with stricter id validation.
