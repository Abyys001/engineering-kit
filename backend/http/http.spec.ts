import { ConflictException, NotFoundException } from "@nestjs/common"
import { describe, expect, it } from "vitest"
import { z } from "zod"

import { toProblem } from "./problem.filter"
import { signWebhook, verifyWebhook } from "./webhooks"
import { openApiSchema, ZodValidationPipe } from "./zod"

describe("toProblem", () => {
  it("maps HttpExceptions to RFC 9457 problems", () => {
    expect(toProblem(new NotFoundException("Project not found"), "/projects/1", "req-1")).toEqual({
      type: "about:blank", title: "Not found", status: 404, detail: "Project not found", instance: "/projects/1", requestId: "req-1",
    })
    expect(toProblem(new ConflictException()).status).toBe(409)
  })

  it("maps Zod errors to 422 with field paths", () => {
    const r = z.object({ name: z.string().min(2), budget: z.object({ minor: z.number().int() }) }).safeParse({ name: "a", budget: { minor: 1.5 } })
    const p = toProblem(r.error)
    expect(p.status).toBe(422)
    expect(p.errors?.map((e) => e.path)).toEqual(["name", "budget.minor"])
  })

  it("never leaks unknown error details", () => {
    const p = toProblem(new Error("connection string postgres://user:pass@db"))
    expect(p).toEqual({ type: "about:blank", title: "Internal server error", status: 500, instance: undefined, requestId: undefined })
  })
})

describe("ZodValidationPipe + openApiSchema", () => {
  const schema = z.object({ name: z.string().min(1), tags: z.array(z.string()).default([]) })
  it("parses and applies defaults, throws ZodError on bad input", () => {
    const pipe = new ZodValidationPipe(schema)
    expect(pipe.transform({ name: "x" }, { type: "body" })).toEqual({ name: "x", tags: [] })
    expect(() => pipe.transform({}, { type: "body" })).toThrow(z.ZodError)
  })
  it("emits an OpenAPI 3.1 compatible JSON schema without $schema", () => {
    const json = openApiSchema(schema)
    expect(json.$schema).toBeUndefined()
    expect(json).toMatchObject({ type: "object", required: ["name"] })
  })
})

describe("webhooks", () => {
  const secret = "whsec_test"
  const body = JSON.stringify({ id: "evt_1" })
  it("verifies its own signatures", () => {
    const header = signWebhook(secret, body, 1_700_000_000)
    expect(verifyWebhook(secret, body, header, 300, 1_700_000_100)).toEqual({ ok: true, timestamp: 1_700_000_000 })
  })
  it("rejects tampered bodies, wrong secrets, old timestamps and garbage", () => {
    const header = signWebhook(secret, body, 1_700_000_000)
    expect(verifyWebhook(secret, body + " ", header, 300, 1_700_000_000)).toEqual({ ok: false, reason: "mismatch" })
    expect(verifyWebhook("other", body, header, 300, 1_700_000_000)).toEqual({ ok: false, reason: "mismatch" })
    expect(verifyWebhook(secret, body, header, 300, 1_700_001_000)).toEqual({ ok: false, reason: "expired" })
    expect(verifyWebhook(secret, body, "nonsense", 300, 1_700_000_000)).toEqual({ ok: false, reason: "malformed" })
  })
})
