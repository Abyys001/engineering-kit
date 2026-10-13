import { randomUUID } from "node:crypto"

/** Upload policy: what a tenant may upload. Products tighten or extend it. */
export const UPLOAD_POLICY = {
  maxBytes: 25 * 1024 * 1024,
  contentTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "application/pdf", "text/csv", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
}

export const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"])

/** Display name kept, but the object key never contains user-controlled path segments. */
export function safeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "file"
  const cleaned = base.normalize("NFKC").replace(/[^\p{L}\p{N}._-]+/gu, "-").replace(/^[.-]+/, "").slice(0, 120)
  return cleaned || "file"
}

/** `<tenant>/<yyyy>/<mm>/<uuid>/<safe name>` — tenant prefix enables per-tenant lifecycle/IAM rules. */
export function objectKey(tenantId: string, filename: string, now = new Date()): string {
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0")
  return `${tenantId}/${now.getUTCFullYear()}/${mm}/${randomUUID()}/${safeFilename(filename)}`
}

export function checkUpload(contentType: string, size: number): string | null {
  if (!UPLOAD_POLICY.contentTypes.includes(contentType)) return `content type ${contentType} is not allowed`
  if (!Number.isInteger(size) || size <= 0) return "size must be a positive integer"
  if (size > UPLOAD_POLICY.maxBytes) return `file is larger than ${UPLOAD_POLICY.maxBytes} bytes`
  return null
}
