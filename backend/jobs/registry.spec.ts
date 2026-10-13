import { describe, expect, it } from "vitest"
import { z } from "zod"

import { DEFAULT_JOB_OPTIONS, defineJob, dlqName, jobDefinition } from "./registry"

describe("job registry", () => {
  it("derives the queue from the name and registers the definition", () => {
    const job = defineJob("reports.render", z.object({ reportId: z.string().uuid() }))
    expect(job.queue).toBe("reports")
    expect(jobDefinition("reports.render")).toBe(job)
    expect(job.schema.safeParse({ reportId: "nope" }).success).toBe(false)
  })

  it("rejects bad names and duplicates", () => {
    expect(() => defineJob("render", z.any())).toThrow(/<queue>.<job>/)
    expect(() => defineJob("Reports.render", z.any())).toThrow()
    defineJob("emails.send", z.any())
    expect(() => defineJob("emails.send", z.any())).toThrow(/already defined/)
  })

  it("has safe defaults and DLQ naming", () => {
    expect(DEFAULT_JOB_OPTIONS).toMatchObject({ attempts: 5, backoff: { type: "exponential" }, removeOnFail: false })
    expect(dlqName("notifications")).toBe("notifications-dlq")
  })
})
