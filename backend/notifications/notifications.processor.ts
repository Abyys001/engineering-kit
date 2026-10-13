import { Processor } from "@nestjs/bullmq"
import { Inject } from "@nestjs/common"
import type { Job } from "bullmq"
import { eq } from "drizzle-orm"

import { user } from "../authentication/schema"
import { DB_ADMIN, type Database } from "../database/database.module"
import { DeadLetteringProcessor } from "../jobs/dead-letter.processor"
import { JobsService } from "../jobs/jobs.service"

import { MailerService } from "./mailer.service"
import { PUSH_PROVIDER, type PushProvider } from "./push"
import { notificationMessage } from "./schema"
import { getWorkflow } from "./workflows"

/** Delivers one message per job. Idempotent: anything not "queued" is left alone on retries/replays. */
@Processor("notifications")
export class NotificationsProcessor extends DeadLetteringProcessor {
  constructor(
    @Inject(DB_ADMIN) private readonly db: Database,
    private readonly mailer: MailerService,
    @Inject(PUSH_PROVIDER) private readonly push: PushProvider,
    protected readonly jobs: JobsService,
  ) {
    super()
  }

  async process(job: Job<{ messageId: string }>) {
    const [msg] = await this.db.select().from(notificationMessage).where(eq(notificationMessage.id, job.data.messageId)).limit(1)
    if (!msg || msg.status !== "queued") return { skipped: true }
    const mark = (status: "sent" | "failed" | "skipped", error?: string) =>
      this.db.update(notificationMessage).set({ status, error, sentAt: status === "sent" ? new Date() : null }).where(eq(notificationMessage.id, msg.id))

    if (msg.channel === "in_app") {
      await mark("sent")
    } else if (msg.channel === "email") {
      const [recipient] = await this.db.select({ email: user.email, verified: user.emailVerified }).from(user).where(eq(user.id, msg.userId)).limit(1)
      if (!recipient) return mark("skipped", "user not found")
      const step = getWorkflow(msg.workflow)?.steps.find((s) => s.channel === "email")
      const element = step?.render(msg.data).email
      await this.mailer.send({ to: recipient.email, subject: msg.title, text: msg.body, element, actionUrl: msg.actionUrl ?? undefined })
      await mark("sent")
    } else {
      const r = await this.push.send({ userId: msg.userId }, { title: msg.title, body: msg.body, data: msg.data })
      await mark(r.delivered ? "sent" : "skipped", r.detail)
    }
    return { delivered: msg.channel }
  }
}
