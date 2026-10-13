import { createHash } from "node:crypto"

import { type CallHandler, ConflictException, type ExecutionContext, Inject, Injectable, type NestInterceptor, UnprocessableEntityException } from "@nestjs/common"
import type { Request, Response } from "express"
import type { Redis } from "ioredis"
import { from, type Observable, of, switchMap, tap } from "rxjs"

import { REDIS } from "./redis.module"

const KEY = /^[A-Za-z0-9_-]{8,128}$/
const TTL_SECONDS = 24 * 60 * 60

interface Stored {
  fingerprint: string
  status: number
  body: unknown
}

/**
 * `Idempotency-Key` for unsafe methods (IETF draft-ietf-httpapi-idempotency-key-header):
 * - first request: reserve the key (SET NX), run the handler, store status + body for 24 h;
 * - retry with the same key + same payload: replay the stored response (`Idempotent-Replayed: true`);
 * - same key while the first is still running: 409; same key with a different payload: 422.
 * Keys are scoped per user (or IP) and route, so clients can't collide with each other.
 */
@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest<Request & { user?: { id: string } }>()
    const res = ctx.switchToHttp().getResponse<Response>()
    const key = req.header("idempotency-key")
    if (!key || !["POST", "PATCH"].includes(req.method)) return next.handle()
    if (!KEY.test(key)) throw new UnprocessableEntityException("Idempotency-Key must be 8–128 URL-safe characters")

    const owner = req.user?.id ?? req.ip ?? "anon"
    const redisKey = `idem:${owner}:${req.method}:${req.route?.path ?? req.path}:${key}`
    const fingerprint = createHash("sha256").update(JSON.stringify(req.body ?? null)).digest("hex")

    return from(this.redis.set(redisKey, JSON.stringify({ fingerprint, status: 0, body: null }), "EX", TTL_SECONDS, "NX")).pipe(
      switchMap((reserved) => {
        if (reserved) {
          return next.handle().pipe(
            tap({
              next: (body) => void this.redis.set(redisKey, JSON.stringify({ fingerprint, status: res.statusCode, body } satisfies Stored), "EX", TTL_SECONDS),
              // A failed attempt releases the key so the client can retry.
              error: () => void this.redis.del(redisKey),
            }),
          )
        }
        return from(this.redis.get(redisKey)).pipe(
          switchMap((raw) => {
            const stored = raw ? (JSON.parse(raw) as Stored) : null
            if (!stored || stored.status === 0) throw new ConflictException("A request with this Idempotency-Key is still in progress")
            if (stored.fingerprint !== fingerprint) throw new UnprocessableEntityException("Idempotency-Key was already used with a different payload")
            res.status(stored.status).setHeader("Idempotent-Replayed", "true")
            return of(stored.body)
          }),
        )
      }),
    )
  }
}
