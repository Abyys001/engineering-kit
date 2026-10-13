import type { INestApplication } from "@nestjs/common"
import sharp from "sharp"
import request from "supertest"

export const ORIGIN = () => process.env.WEB_ORIGIN!

export const uid = () => Math.random().toString(36).slice(2, 10)

/** Signs up a fresh user (cookie session kept by the agent), creates an organization and activates it. */
export async function userWithOrg(app: INestApplication, label: string) {
  const agent = request.agent(app.getHttpServer())
  const email = `${label}-${uid()}@test.local`
  const signUp = await agent.post("/api/auth/sign-up/email").set("Origin", ORIGIN()).send({ email, password: "correct-horse-battery", name: label })
  if (signUp.status !== 200) throw new Error(`sign-up failed ${signUp.status} ${signUp.text}`)
  const org = await agent.post("/api/auth/organization/create").set("Origin", ORIGIN()).send({ name: `${label} Org`, slug: `${label}-${uid()}` })
  if (org.status !== 200) throw new Error(`org create failed ${org.status} ${org.text}`)
  await agent.post("/api/auth/organization/set-active").set("Origin", ORIGIN()).send({ organizationId: org.body.id }).expect(200)
  return { agent, email, userId: signUp.body.user.id as string, orgId: org.body.id as string }
}

export async function waitFor<T>(fn: () => Promise<T | undefined | null | false>, timeoutMs = 15_000): Promise<T> {
  const start = Date.now()
  for (;;) {
    const v = await fn()
    if (v) return v
    if (Date.now() - start > timeoutMs) throw new Error("waitFor timed out")
    await new Promise((r) => setTimeout(r, 200))
  }
}

export const tinyPng = () => sharp({ create: { width: 1600, height: 900, channels: 3, background: "#4f46e5" } }).png().toBuffer()
