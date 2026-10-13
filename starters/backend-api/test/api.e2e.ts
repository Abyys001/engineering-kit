import type { INestApplication } from "@nestjs/common"
import { sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { Redis } from "ioredis"
import { Pool } from "pg"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createApp } from "../src/bootstrap"
import { loadEnv } from "../src/config/env"
import { AUTH } from "../src/modules/authentication/authentication.module"
import type { Auth } from "../src/modules/authentication/auth"
import { RedisThrottlerStorage } from "../src/modules/http/redis-throttler.storage"
import { OutboxRelay } from "../src/modules/jobs/outbox-relay"

import { ORIGIN, tinyPng, uid, userWithOrg, waitFor } from "./helpers"

let app: INestApplication
const env = loadEnv()
const owner = new Pool({ connectionString: env.DATABASE_URL })
const apiRole = new Pool({ connectionString: env.DATABASE_APP_URL })

beforeAll(async () => {
  app = await createApp(env, { logger: false })
  await app.init()
})

afterAll(async () => {
  await app?.close()
  await owner.end()
  await apiRole.end()
})

const projectBody = (name = "Apollo") => ({ name, description: "Moon shot", budget: { minor: "1250000", currency: "EUR" } })

describe("auth + access", () => {
  it("rejects anonymous calls with 401 problem+json", async () => {
    const res = await (await import("supertest")).default(app.getHttpServer()).get("/projects")
    expect(res.status).toBe(401)
    expect(res.headers["content-type"]).toContain("application/problem+json")
    expect(res.body).toMatchObject({ status: 401, instance: "/projects" })
    expect(res.body.requestId).toBeTruthy()
  })

  it("an organization creator is owner with every permission", async () => {
    const a = await userWithOrg(app, "owner")
    const res = await a.agent.get("/access/permissions").expect(200)
    expect(res.body).toEqual({ tenantId: a.orgId, permissions: ["*:*"] })
    expect((await a.agent.get("/access/can").query({ resource: "project", action: "delete" })).body).toEqual({ can: true })
  })
})

describe("projects: validation, idempotency, permissions, tenant isolation", () => {
  it("validates bodies into 422 problems with field paths", async () => {
    const a = await userWithOrg(app, "val")
    const res = await a.agent.post("/projects").send({ name: "", budget: { minor: "1.5", currency: "eur" } }).expect(422)
    expect(res.body.errors.map((e: { path: string }) => e.path).sort()).toEqual(["budget.currency", "budget.minor", "name"])
  })

  it("replays idempotent creates and rejects key reuse with another payload", async () => {
    const a = await userWithOrg(app, "idem")
    const key = `k-${uid()}-${uid()}`
    const first = await a.agent.post("/projects").set("Idempotency-Key", key).send(projectBody()).expect(201)
    const replay = await a.agent.post("/projects").set("Idempotency-Key", key).send(projectBody()).expect(201)
    expect(replay.headers["idempotent-replayed"]).toBe("true")
    expect(replay.body.id).toBe(first.body.id)
    await a.agent.post("/projects").set("Idempotency-Key", key).send(projectBody("Other")).expect(422)
    expect((await a.agent.get("/projects").expect(200)).body.items).toHaveLength(1)
  })

  it("keeps tenants apart through the API and in the database (RLS)", async () => {
    const a = await userWithOrg(app, "tenant-a")
    const b = await userWithOrg(app, "tenant-b")
    const created = await a.agent.post("/projects").send(projectBody("Secret")).expect(201)
    await b.agent.get(`/projects/${created.body.id}`).expect(404)
    expect((await b.agent.get("/projects").expect(200)).body.items).toEqual([])

    // Straight to Postgres as the API role: no tenant set → nothing visible; tenant B → still nothing.
    const db = drizzle(apiRole)
    expect((await db.execute(sql`select id from project where id = ${created.body.id}`)).rows).toHaveLength(0)
    const asB = await db.transaction(async (tx) => {
      await tx.execute(sql`select set_config('app.tenant_id', ${b.orgId}, true)`)
      return tx.execute(sql`select id from project where id = ${created.body.id}`)
    })
    expect(asB.rows).toHaveLength(0)
    // …and the API role can't write into another tenant either.
    await expect(
      db.transaction(async (tx) => {
        await tx.execute(sql`select set_config('app.tenant_id', ${b.orgId}, true)`)
        await tx.execute(sql`insert into project (tenant_id, name, budget_minor, budget_currency) values (${a.orgId}, 'x', 1, 'EUR')`)
      }),
    ).rejects.toSatisfy((e: Error & { cause?: Error }) => /row-level security/.test(e.cause?.message ?? e.message))
  })

  it("enforces role permissions: a viewer can read but not create", async () => {
    const a = await userWithOrg(app, "roles")
    const viewer = await userWithOrg(app, "viewer")
    const auth = app.get<Auth>(AUTH)
    await auth.api.addMember({ body: { userId: viewer.userId, organizationId: a.orgId, role: "viewer" } })
    await viewer.agent.post("/api/auth/organization/set-active").set("Origin", ORIGIN()).send({ organizationId: a.orgId }).expect(200)
    await viewer.agent.get("/projects").expect(200)
    const denied = await viewer.agent.post("/projects").send(projectBody()).expect(403)
    expect(denied.body.detail).toBe("missing permission project:create")
  })
})

describe("audit chain", () => {
  it("verifies, and detects tampering by the database owner", async () => {
    const a = await userWithOrg(app, "audit")
    const p = await a.agent.post("/projects").send(projectBody()).expect(201)
    await a.agent.patch(`/projects/${p.body.id}`).send({ name: "Renamed" }).expect(200)
    expect((await a.agent.get("/audit/verify").expect(200)).body).toEqual({ ok: true, events: 2 })
    // The API role can't rewrite history…
    await expect(apiRole.query("update audit_event set action = 'x' where tenant_id = $1", [a.orgId])).rejects.toThrow(/permission denied/)
    // …and if the owner does, verification points at the edited event.
    await owner.query("update audit_event set data = '{\"name\":\"Forged\"}' where tenant_id = $1 and seq = 1", [a.orgId])
    expect((await a.agent.get("/audit/verify").expect(200)).body).toEqual({ ok: false, events: 2, brokenAtSeq: 1 })
  })
})

describe("outbox → BullMQ → notifications", () => {
  it("delivers in-app and email notifications for a created project", async () => {
    const a = await userWithOrg(app, "notify")
    await a.agent.post("/projects").send(projectBody("Gemini")).expect(201)
    await app.get(OutboxRelay).tick()
    const inbox = await waitFor(async () => {
      const r = await a.agent.get("/notifications").expect(200)
      return r.body.items.length ? r.body : null
    })
    expect(inbox.items[0]).toMatchObject({ workflow: "project.created", title: "Project created" })
    expect(inbox.unread).toBe(1)
    await a.agent.post("/notifications/read-all").expect(201)
    expect((await a.agent.get("/notifications").expect(200)).body.unread).toBe(0)

    const mail = await waitFor(async () => {
      const r = await fetch(`http://localhost:${process.env.MAILPIT_UI_PORT ?? 8025}/api/v1/search?query=${encodeURIComponent(`to:${a.email}`)}`)
      const body = (await r.json()) as { messages: { Subject: string }[] }
      return body.messages.find((m) => m.Subject.includes("Gemini"))
    })
    expect(mail.Subject).toBe("Project “Gemini” created")
  })

  it("respects a per-channel opt-out", async () => {
    const a = await userWithOrg(app, "optout")
    await a.agent.put("/notifications/preferences").send({ workflow: "project.created", channel: "in_app", enabled: false }).expect(200)
    await a.agent.post("/projects").send(projectBody()).expect(201)
    await app.get(OutboxRelay).tick()
    await new Promise((r) => setTimeout(r, 1500))
    expect((await a.agent.get("/notifications").expect(200)).body.items).toEqual([])
  })
})

describe("file storage", () => {
  it("presigned upload → scan → WebP variants → presigned download", async () => {
    const a = await userWithOrg(app, "files")
    const png = await tinyPng()
    const up = await a.agent.post("/files/uploads").send({ filename: "../../banner image.png", contentType: "image/png", size: png.length }).expect(201)
    expect(up.body.uploadUrl).toContain("X-Amz-Signature")
    const put = await fetch(up.body.uploadUrl, { method: "PUT", body: new Uint8Array(png), headers: { "content-type": "image/png" } })
    expect(put.status).toBe(200)
    await a.agent.post(`/files/${up.body.fileId}/complete`).expect(201)
    const ready = await waitFor(async () => {
      const r = await a.agent.get(`/files/${up.body.fileId}`).expect(200)
      return r.body.status === "clean" && r.body.variants.length === 2 ? r.body : null
    })
    expect(ready.filename).toBe("../../banner image.png")
    const dl = await a.agent.get(`/files/${up.body.fileId}/download`).query({ variant: "320" }).expect(200)
    const file = await fetch(dl.body.url)
    expect(file.status).toBe(200)
    expect(file.headers.get("content-type")).toBe("image/webp")
  })

  it("rejects disallowed types and size mismatches", async () => {
    const a = await userWithOrg(app, "files-bad")
    await a.agent.post("/files/uploads").send({ filename: "x.exe", contentType: "application/x-msdownload", size: 10 }).expect(400)
    const up = await a.agent.post("/files/uploads").send({ filename: "a.png", contentType: "image/png", size: 999 }).expect(201)
    const put = await fetch(up.body.uploadUrl, { method: "PUT", body: new Uint8Array(10), headers: { "content-type": "image/png" } })
    expect(put.ok).toBe(false)
  })
})

describe("rate limiting storage (shared across instances)", () => {
  it("blocks after the limit inside the window", async () => {
    const redis = new Redis(env.REDIS_URL)
    const storage = new RedisThrottlerStorage(redis)
    const key = `test-${uid()}`
    const hits = []
    for (let i = 0; i < 3; i++) hits.push(await storage.increment(key, 60_000, 2, 0, "default"))
    expect(hits.map((h) => h.isBlocked)).toEqual([false, false, true])
    expect(hits[2]!.totalHits).toBe(3)
    await redis.quit()
  })
})
