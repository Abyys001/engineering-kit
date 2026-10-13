import { Inject, Injectable, Logger, type OnApplicationShutdown, type OnModuleInit } from "@nestjs/common"
import { sql } from "drizzle-orm"

import { DB_ADMIN, type Database } from "../database/database.module"

import { JobsService } from "./jobs.service"

const BATCH = 100
const MAX_ATTEMPTS = 10

/**
 * Publishes committed outbox rows to BullMQ. `FOR UPDATE SKIP LOCKED` lets several API instances run
 * the relay without double-publishing; a row is marked published only after BullMQ accepted the job.
 * Delivery is at-least-once, so job handlers must be idempotent (use the outbox id as job id).
 */
@Injectable()
export class OutboxRelay implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(OutboxRelay.name)
  private timer?: NodeJS.Timeout
  private running = false

  constructor(
    @Inject(DB_ADMIN) private readonly db: Database,
    private readonly jobs: JobsService,
  ) {}

  onModuleInit() {
    if (process.env.OUTBOX_RELAY === "off") return
    this.timer = setInterval(() => void this.tick(), Number(process.env.OUTBOX_INTERVAL_MS ?? 1_000))
  }

  onApplicationShutdown() {
    clearInterval(this.timer)
  }

  /** One pass; returns how many rows were published. Exposed for tests and manual draining. */
  async tick(): Promise<number> {
    if (this.running) return 0
    this.running = true
    try {
      return await this.db.transaction(async (tx) => {
        const rows = await tx.execute<{ id: string; topic: string; payload: unknown; attempts: number }>(sql`
          select id, topic, payload, attempts from outbox
          where published_at is null and attempts < ${MAX_ATTEMPTS}
          order by id limit ${BATCH} for update skip locked`)
        let published = 0
        for (const row of rows.rows) {
          try {
            await this.jobs.enqueueByName(row.topic, row.payload, { jobId: row.id })
            await tx.execute(sql`update outbox set published_at = now() where id = ${row.id}`)
            published++
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err)
            await tx.execute(sql`update outbox set attempts = attempts + 1, last_error = ${message} where id = ${row.id}`)
            this.logger.warn({ id: row.id, topic: row.topic, err: message }, "outbox publish failed")
          }
        }
        return published
      })
    } finally {
      this.running = false
    }
  }
}
