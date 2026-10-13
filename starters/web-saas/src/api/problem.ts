export interface ProblemFieldError {
  path: string
  message: string
  code?: string
}

export interface ProblemBody {
  type?: string
  title?: string
  status?: number
  detail?: string
  instance?: string
  requestId?: string
  errors?: ProblemFieldError[]
}

/** An RFC 9457 `application/problem+json` response from the API, as a throwable error. */
export class ProblemError extends Error {
  readonly status: number
  readonly title: string
  readonly detail?: string
  readonly requestId?: string
  readonly errors: ProblemFieldError[]

  constructor(body: ProblemBody, fallbackStatus: number) {
    super(body.detail ?? body.title ?? `Request failed (${fallbackStatus})`)
    this.name = "ProblemError"
    this.status = body.status ?? fallbackStatus
    this.title = body.title ?? "Request failed"
    this.detail = body.detail
    this.requestId = body.requestId
    this.errors = body.errors ?? []
  }

  /** Message for one form field. Accepts dotted API paths (`budget.minor`) or their last segment. */
  fieldMessage(path: string): string | undefined {
    return this.errors.find((e) => e.path === path)?.message
  }

  /** Field errors keyed by API path, for `setError`-style form libraries. */
  fieldMessages(): Record<string, string> {
    return Object.fromEntries(this.errors.map((e) => [e.path, e.message]))
  }
}

export const isProblem = (e: unknown): e is ProblemError => e instanceof ProblemError
