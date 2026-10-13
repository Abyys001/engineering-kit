import { ProblemError, type ProblemBody } from "./problem"

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"

const hasBody = (method: string) => method !== "GET" && method !== "HEAD"

async function readProblem(res: Response): Promise<ProblemError> {
  const type = res.headers.get("content-type") ?? ""
  if (type.includes("json")) {
    const body = (await res.json().catch(() => null)) as ProblemBody | null
    if (body && typeof body === "object") return new ProblemError(body, res.status)
  }
  return new ProblemError({ title: res.statusText || "Request failed", status: res.status }, res.status)
}

/**
 * Orval mutator. Cookie session (`credentials: include`), RFC 9457 errors thrown as `ProblemError`,
 * and a generated `Idempotency-Key` on POST unless the caller passed one (retry-safe creates).
 */
export async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase()
  const headers = new Headers(init.headers)
  if (method === "POST" && !headers.has("Idempotency-Key")) headers.set("Idempotency-Key", crypto.randomUUID())
  if (init.body && hasBody(method) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json")

  const res = await fetch(/^https?:\/\//.test(url) ? url : `${API_URL}${url}`, { ...init, method, headers, credentials: "include" })
  if (!res.ok) throw await readProblem(res)
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

/** Orval reads this to type every hook's `error` as the thrown ProblemError instead of the raw body type. */
export type ErrorType<_Body> = ProblemError
