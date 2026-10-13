import type { IncomingMessage, ServerResponse } from "node:http"

import pino from "pino"
import { describe, expect, it } from "vitest"

import { REDACT_PATHS, requestId } from "./logging.module"

const fakeRes = () => {
  const headers: Record<string, string> = {}
  return { res: { setHeader: (k: string, v: string) => (headers[k] = v) } as unknown as ServerResponse, headers }
}

describe("requestId", () => {
  it("reuses a well-formed inbound x-request-id and echoes it", () => {
    const { res, headers } = fakeRes()
    expect(requestId({ headers: { "x-request-id": "abc-12345" } } as unknown as IncomingMessage, res)).toBe("abc-12345")
    expect(headers["x-request-id"]).toBe("abc-12345")
  })

  it("falls back to the traceparent trace id, then a UUID; rejects injected values", () => {
    const traceId = "4bf92f3577b34da6a3ce929d0e0e4736"
    expect(requestId({ headers: { traceparent: `00-${traceId}-00f067aa0ba902b7-01` } } as unknown as IncomingMessage, fakeRes().res)).toBe(traceId)
    const id = requestId({ headers: { "x-request-id": "bad\nvalue" } } as unknown as IncomingMessage, fakeRes().res)
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
  })
})

describe("redaction", () => {
  it("censors credentials in request headers and bodies", () => {
    const lines: string[] = []
    const log = pino({ redact: { paths: REDACT_PATHS, censor: "[redacted]" } }, { write: (l: string) => lines.push(l) })
    log.info({ req: { headers: { authorization: "Bearer secret-token", cookie: "s=1" } }, body: { password: "hunter2", email: "a@b.c" } })
    const out = lines.join("")
    expect(out).not.toContain("secret-token")
    expect(out).not.toContain("hunter2")
    expect(out).toContain("a@b.c")
  })
})
