import type { JobsOptions } from "bullmq"
import type { z, ZodType } from "zod"

/** A job type: "<queue>.<name>" plus the Zod schema its payload must satisfy. */
export interface JobDefinition<S extends ZodType = ZodType> {
  name: string
  queue: string
  schema: S
  options?: JobsOptions
}

export type JobPayload<J extends JobDefinition> = z.input<J["schema"]>

/** Retries with exponential backoff (2s, 4s, 8s…), keep failures for inspection, trim successes. */
export const DEFAULT_JOB_OPTIONS: JobsOptions = {
  attempts: 5,
  backoff: { type: "exponential", delay: 2_000 },
  removeOnComplete: { count: 1_000 },
  removeOnFail: false,
}

const registry = new Map<string, JobDefinition>()

/** `defineJob("notifications.deliver", schema)` — the queue is the part before the first dot. */
export function defineJob<S extends ZodType>(name: string, schema: S, options?: JobsOptions): JobDefinition<S> {
  const [queue, job] = name.split(".", 2)
  if (!queue || !job || !/^[a-z][a-z0-9-]*$/.test(queue)) throw new Error(`job name must be "<queue>.<job>", got ${JSON.stringify(name)}`)
  if (registry.has(name)) throw new Error(`job ${name} is already defined`)
  const def = { name, queue, schema, options }
  registry.set(name, def)
  return def
}

export function jobDefinition(name: string): JobDefinition | undefined {
  return registry.get(name)
}

export const dlqName = (queue: string) => `${queue}-dlq`
