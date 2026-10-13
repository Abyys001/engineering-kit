import { http, HttpResponse } from "msw"
import { describe, expect, it, vi } from "vitest"

import { server } from "~/test/server"

import { apiFetch } from "./fetcher"
import { ProblemError, isProblem } from "./problem"

const URL = "http://api.test/things"

describe("apiFetch", () => {
  it("sends credentials and returns the JSON body", async () => {
    server.use(http.get(URL, () => HttpResponse.json({ ok: true })))
    const fetchSpy = vi.spyOn(globalThis, "fetch")
    await expect(apiFetch("/things")).resolves.toEqual({ ok: true })
    expect(fetchSpy).toHaveBeenCalledWith(URL, expect.objectContaining({ credentials: "include", method: "GET" }))
    fetchSpy.mockRestore()
  })

  it("parses application/problem+json into a typed ProblemError with field errors", async () => {
    server.use(
      http.post(URL, () =>
        HttpResponse.json(
          { type: "about:blank", title: "Validation failed", status: 422, detail: "Invalid body", requestId: "req-1", errors: [{ path: "budget.minor", message: "Must be an integer", code: "invalid_string" }] },
          { status: 422, headers: { "content-type": "application/problem+json" } },
        ),
      ),
    )
    const error = await apiFetch("/things", { method: "POST", body: "{}" }).catch((e: unknown) => e)
    expect(isProblem(error)).toBe(true)
    const problem = error as ProblemError
    expect(problem.status).toBe(422)
    expect(problem.requestId).toBe("req-1")
    expect(problem.message).toBe("Invalid body")
    expect(problem.fieldMessage("budget.minor")).toBe("Must be an integer")
    expect(problem.fieldMessages()).toEqual({ "budget.minor": "Must be an integer" })
  })

  it("falls back to a ProblemError for non-JSON error bodies", async () => {
    server.use(http.get(URL, () => new HttpResponse("upstream down", { status: 502, statusText: "Bad Gateway" })))
    const error = (await apiFetch("/things").catch((e: unknown) => e)) as ProblemError
    expect(error).toBeInstanceOf(ProblemError)
    expect(error.status).toBe(502)
    expect(error.errors).toEqual([])
  })

  it("adds a generated Idempotency-Key on POST, keeps a caller-supplied one, and skips GET", async () => {
    const seen: Array<string | null> = []
    server.use(
      http.post(URL, ({ request }) => {
        seen.push(request.headers.get("idempotency-key"))
        return HttpResponse.json({})
      }),
      http.get(URL, ({ request }) => {
        seen.push(request.headers.get("idempotency-key"))
        return HttpResponse.json({})
      }),
    )
    await apiFetch("/things", { method: "POST", body: "{}" })
    await apiFetch("/things", { method: "POST", body: "{}", headers: { "Idempotency-Key": "caller-key-123" } })
    await apiFetch("/things")
    expect(seen[0]).toMatch(/^[0-9a-f-]{36}$/)
    expect(seen[1]).toBe("caller-key-123")
    expect(seen[2]).toBeNull()
  })

  it("returns undefined for 204", async () => {
    server.use(http.delete(URL, () => new HttpResponse(null, { status: 204 })))
    await expect(apiFetch("/things", { method: "DELETE" })).resolves.toBeUndefined()
  })
})
