import { createHash } from "node:crypto"

export const GENESIS = "0".repeat(64)

export interface ChainEvent {
  tenantId: string
  seq: number
  actorId: string | null
  action: string
  targetType: string
  targetId: string | null
  data: Record<string, unknown>
  createdAt: string
}

/** Deterministic JSON: object keys sorted at every level, so the hash doesn't depend on key order. */
export function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`
  const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`
}

export function chainHash(prevHash: string, event: ChainEvent): string {
  return createHash("sha256").update(prevHash).update(canonical(event)).digest("hex")
}

/** Index of the first broken link, or -1 when the whole chain verifies. Rows must be ordered by seq. */
export function firstBrokenLink(rows: (ChainEvent & { prevHash: string; hash: string })[]): number {
  let prev = GENESIS
  for (const [i, row] of rows.entries()) {
    const { prevHash, hash, ...event } = row
    if (prevHash !== prev || row.seq !== i + 1 || chainHash(prev, event) !== hash) return i
    prev = hash
  }
  return -1
}
