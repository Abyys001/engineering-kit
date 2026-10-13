import { BullModule } from "@nestjs/bullmq"
import { type DynamicModule, Global, Module } from "@nestjs/common"

import { JobsService } from "./jobs.service"
import { OutboxRelay } from "./outbox-relay"
import { DEFAULT_JOB_OPTIONS, dlqName } from "./registry"

export interface JobsOptionsInput {
  /** Valkey/Redis URL. BullMQ needs `noeviction` (the starter's compose sets it). */
  url: string
  queues: string[]
  /** Run the outbox relay in this process (default true). */
  outboxRelay?: boolean
}

@Global()
@Module({})
export class JobsModule {
  static forRoot(o: JobsOptionsInput): DynamicModule {
    const { hostname, port, password, username, pathname } = new URL(o.url)
    const connection = { host: hostname, port: Number(port || 6379), password: password || undefined, username: username || undefined, db: Number(pathname.slice(1) || 0) }
    const queues = o.queues.flatMap((q) => [q, dlqName(q)])
    return {
      module: JobsModule,
      imports: [
        BullModule.forRoot({ connection, defaultJobOptions: DEFAULT_JOB_OPTIONS }),
        BullModule.registerQueue(...queues.map((name) => ({ name }))),
      ],
      providers: [JobsService, ...(o.outboxRelay === false ? [] : [OutboxRelay])],
      exports: [JobsService, BullModule],
    }
  }
}
