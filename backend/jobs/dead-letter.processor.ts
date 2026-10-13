import { OnWorkerEvent, WorkerHost } from "@nestjs/bullmq"
import { Logger } from "@nestjs/common"
import type { Job } from "bullmq"

import type { JobsService } from "./jobs.service"
import { dlqName } from "./registry"

/**
 * Base class for processors: when a job has used all its attempts, a copy goes to "<queue>-dlq" with
 * the error, so failures are visible, replayable, and never silently dropped.
 */
export abstract class DeadLetteringProcessor extends WorkerHost {
  protected readonly logger = new Logger(this.constructor.name)

  protected abstract readonly jobs: JobsService

  @OnWorkerEvent("failed")
  async onFailed(job: Job | undefined, error: Error) {
    if (!job) return
    const attempts = job.opts.attempts ?? 1
    if (job.attemptsMade < attempts) return
    this.logger.error({ jobId: job.id, name: job.name, err: error.message }, "job exhausted retries → dead-letter queue")
    await this.jobs.queue(dlqName(job.queueName)).add(job.name, { original: job.data, error: error.message, failedAt: new Date().toISOString() }, { removeOnComplete: false })
  }
}
