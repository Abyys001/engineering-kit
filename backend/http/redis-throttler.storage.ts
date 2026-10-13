import { Inject, Injectable } from "@nestjs/common"
import type { ThrottlerStorage } from "@nestjs/throttler"
import type { Redis } from "ioredis"

import { REDIS } from "./redis.module"

interface ThrottlerStorageRecord {
  totalHits: number
  timeToExpire: number
  isBlocked: boolean
  timeToBlockExpire: number
}

// Atomic fixed-window counter + optional block period, so every API instance shares one limit.
const SCRIPT = `
local hits = redis.call('INCR', KEYS[1])
if hits == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
local ttl = redis.call('PTTL', KEYS[1])
local blockTtl = redis.call('PTTL', KEYS[2])
if blockTtl <= 0 and hits > tonumber(ARGV[2]) and tonumber(ARGV[3]) > 0 then
  redis.call('SET', KEYS[2], 1, 'PX', ARGV[3])
  blockTtl = tonumber(ARGV[3])
end
return {hits, ttl, blockTtl}
`

/** Redis/Valkey storage for @nestjs/throttler (the community package doesn't support Nest 12 yet). */
@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  async increment(key: string, ttl: number, limit: number, blockDuration: number, throttlerName: string): Promise<ThrottlerStorageRecord> {
    const k = `throttle:${throttlerName}:${key}`
    const [hits, ttlMs, blockMs] = (await this.redis.eval(SCRIPT, 2, k, `${k}:blocked`, ttl, limit, blockDuration)) as [number, number, number]
    const blocked = blockMs > 0 || hits > limit
    return {
      totalHits: hits,
      timeToExpire: Math.max(0, Math.ceil(ttlMs / 1000)),
      isBlocked: blocked,
      timeToBlockExpire: blocked ? Math.max(1, Math.ceil(Math.max(blockMs, ttlMs) / 1000)) : 0,
    }
  }
}
