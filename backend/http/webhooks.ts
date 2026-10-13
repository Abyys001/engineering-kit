import { createHmac, timingSafeEqual } from "node:crypto"

/**
 * Webhook signatures (same scheme as Stripe/Standard Webhooks style): header
 * `Webhook-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256(secret, "<t>.<raw body>")>`.
 * Verify against the *raw* request body and reject old timestamps to stop replays.
 */
export function signWebhook(secret: string, rawBody: string, timestamp = Math.floor(Date.now() / 1000)): string {
  const mac = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex")
  return `t=${timestamp},v1=${mac}`
}

export type WebhookVerification = { ok: true; timestamp: number } | { ok: false; reason: "malformed" | "expired" | "mismatch" }

export function verifyWebhook(secret: string, rawBody: string, header: string | undefined, toleranceSeconds = 300, now = Math.floor(Date.now() / 1000)): WebhookVerification {
  const parts = Object.fromEntries((header ?? "").split(",").map((p) => p.split("=", 2) as [string, string]))
  const t = Number(parts.t)
  if (!parts.t || !parts.v1 || !Number.isInteger(t)) return { ok: false, reason: "malformed" }
  if (Math.abs(now - t) > toleranceSeconds) return { ok: false, reason: "expired" }
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex"))
  const given = Buffer.from(parts.v1)
  return expected.length === given.length && timingSafeEqual(expected, given) ? { ok: true, timestamp: t } : { ok: false, reason: "mismatch" }
}
