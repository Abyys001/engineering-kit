import { randomUUID } from "node:crypto"
import type { IncomingMessage, ServerResponse } from "node:http"

import { type DynamicModule, Module } from "@nestjs/common"
import { trace } from "@opentelemetry/api"
import { LoggerModule } from "nestjs-pino"

/** Headers and fields that must never reach logs. Extend per project; never shorten. */
export const REDACT_PATHS = [
  "req.headers.authorization",
  "req.headers.cookie",
  'req.headers["set-cookie"]',
  'req.headers["x-api-key"]',
  'res.headers["set-cookie"]',
  "*.password",
  "*.newPassword",
  "*.currentPassword",
  "*.token",
  "*.accessToken",
  "*.refreshToken",
  "*.secret",
  "*.otp",
  "*.code",
  "*.cardNumber",
  "*.iban",
]

const REQUEST_ID = /^[A-Za-z0-9._-]{8,128}$/

/**
 * Correlation id: reuse a well-formed inbound `x-request-id`, else the W3C trace id from `traceparent`,
 * else a new UUID. Echoed back as `x-request-id` and attached to every log line and problem response.
 */
export function requestId(req: IncomingMessage, res: ServerResponse): string {
  const inbound = req.headers["x-request-id"]
  const fromHeader = typeof inbound === "string" && REQUEST_ID.test(inbound) ? inbound : undefined
  const traceparent = typeof req.headers.traceparent === "string" ? req.headers.traceparent.split("-")[1] : undefined
  const id = fromHeader ?? (traceparent && /^[0-9a-f]{32}$/.test(traceparent) ? traceparent : randomUUID())
  res.setHeader("x-request-id", id)
  return id
}

export interface LoggingOptions {
  level?: string
  /** Pretty, single-line output is for humans; production stays JSON for the log pipeline. */
  pretty?: boolean
}

@Module({})
export class LoggingModule {
  static forRoot(options: LoggingOptions = {}): DynamicModule {
    return {
      module: LoggingModule,
      imports: [
        LoggerModule.forRoot({
          pinoHttp: {
            level: options.level ?? "info",
            genReqId: requestId,
            redact: { paths: REDACT_PATHS, censor: "[redacted]" },
            // OpenTelemetry: when a span is active, log its ids so logs and traces join up.
            mixin() {
              const span = trace.getActiveSpan()?.spanContext()
              return span ? { trace_id: span.traceId, span_id: span.spanId } : {}
            },
            customProps: (req) => {
              const r = req as IncomingMessage & { user?: { id?: string }; tenantId?: string }
              return { userId: r.user?.id, tenantId: r.tenantId }
            },
            autoLogging: { ignore: (req) => req.url === "/health" },
            serializers: {
              req: (req: { id: string; method: string; url: string }) => ({ id: req.id, method: req.method, url: req.url }),
            },
            ...(options.pretty ? { transport: { target: "pino/file", options: { destination: 1 } } } : {}),
          },
        }),
      ],
      exports: [LoggerModule],
    }
  }
}
