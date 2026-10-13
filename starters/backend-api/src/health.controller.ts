import { Controller, Get, Inject } from "@nestjs/common"
import { sql } from "drizzle-orm"
import type { Redis } from "ioredis"
import { z } from "zod"

import { AllowAnonymous } from "./modules/authentication/authentication.module"
import { DB_ADMIN, type Database } from "./modules/database/database.module"
import { REDIS } from "./modules/http/redis.module"
import { ApiZodResponse } from "./modules/http/zod"

const Health = z.object({ status: z.enum(["ok", "degraded"]), db: z.string(), cache: z.string() })

@Controller("health")
@AllowAnonymous()
export class HealthController {
  constructor(
    @Inject(DB_ADMIN) private readonly db: Database,
    @Inject(REDIS) private readonly redis: Redis,
  ) {}

  @Get()
  @ApiZodResponse(200, Health)
  async check() {
    const [db, cache] = await Promise.allSettled([this.db.execute(sql`select 1`), this.redis.ping()])
    return { status: db.status === "fulfilled" && cache.status === "fulfilled" ? "ok" : "degraded", db: db.status, cache: cache.status }
  }
}
