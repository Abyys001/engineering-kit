import { getQueueToken } from "@nestjs/bullmq"
import { Injectable } from "@nestjs/common"
import { ModuleRef } from "@nestjs/core"
import type { Job, JobsOptions, Queue } from "bullmq"

import { DEFAULT_JOB_OPTIONS, type JobDefinition, type JobPayload, jobDefinition } from "./registry"

@Injectable()
export class JobsService {
  constructor(private readonly moduleRef: ModuleRef) {}

  queue(name: string): Queue {
    return this.moduleRef.get<Queue>(getQueueToken(name), { strict: false })
  }

  /** Validates the payload against the job's schema, then enqueues with the kit's retry defaults. */
  async enqueue<J extends JobDefinition>(job: J, payload: JobPayload<J>, options?: JobsOptions): Promise<Job> {
    const data = job.schema.parse(payload)
    return this.queue(job.queue).add(job.name, data, { ...DEFAULT_JOB_OPTIONS, ...job.options, ...options })
  }

  /** Enqueue by registered name (used by the outbox relay, whose rows carry the job name as topic). */
  async enqueueByName(name: string, payload: unknown, options?: JobsOptions): Promise<Job> {
    const def = jobDefinition(name)
    if (!def) throw new Error(`unknown job ${name}`)
    return this.enqueue(def, payload as never, options)
  }
}
