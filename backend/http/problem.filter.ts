import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common"
import type { Request, Response } from "express"
import { ZodError } from "zod"

/** RFC 9457 problem details. `errors` carries field-level validation failures. */
export interface Problem {
  type: string
  title: string
  status: number
  detail?: string
  instance?: string
  requestId?: string
  errors?: { path: string; message: string; code?: string }[]
}

const TITLES: Record<number, string> = {
  400: "Bad request", 401: "Unauthorized", 403: "Forbidden", 404: "Not found", 409: "Conflict",
  422: "Validation failed", 429: "Too many requests", 500: "Internal server error",
}

export function toProblem(error: unknown, instance?: string, requestId?: string): Problem {
  if (error instanceof ZodError) {
    return {
      type: "https://kit.dev/problems/validation",
      title: TITLES[422]!,
      status: 422,
      instance,
      requestId,
      errors: error.issues.map((i) => ({ path: i.path.join("."), message: i.message, code: i.code })),
    }
  }
  if (error instanceof HttpException) {
    const status = error.getStatus()
    const body = error.getResponse()
    const detail = typeof body === "string" ? body : typeof body === "object" && body && "message" in body ? String((body as { message: unknown }).message) : undefined
    const extra = typeof body === "object" && body && "type" in body ? (body as Partial<Problem>) : {}
    return { type: "about:blank", title: TITLES[status] ?? error.name, status, detail, instance, requestId, ...extra }
  }
  // Never leak internals: unknown errors become a generic 500 tied to the request id in the logs.
  return { type: "about:blank", title: TITLES[500]!, status: HttpStatus.INTERNAL_SERVER_ERROR, instance, requestId }
}

/** Global filter: every error leaves the API as `application/problem+json`. */
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger("Problem")

  catch(error: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const req = ctx.getRequest<Request & { id?: string }>()
    const res = ctx.getResponse<Response>()
    const problem = toProblem(error, req.originalUrl, req.id)
    if (problem.status >= 500) this.logger.error({ err: error, requestId: req.id }, "unhandled error")
    res.status(problem.status).type("application/problem+json").json(problem)
  }
}
