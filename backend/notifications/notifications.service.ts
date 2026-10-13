import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common"
import { and, desc, eq, isNull, lt, sql } from "drizzle-orm"

import { DB, type Database } from "../database/database.module"
import { enqueueOutbox } from "../database/outbox"
import { type TenantScope, withTenant } from "../database/tenant"

import { deliverJob } from "./jobs"
import { type Channel, notificationMessage, notificationPreference } from "./schema"
import { getWorkflow, shouldDeliver } from "./workflows"

@Injectable()
export class NotificationsService {
  constructor(@Inject(DB) private readonly db: Database) {}

  /**
   * Fan out a workflow to one user. Messages and their delivery events are written in one transaction
   * (outbox), so a notification is never lost or duplicated by a crash between write and enqueue.
   */
  async trigger(scope: TenantScope, input: { workflow: string; userId: string; payload: Record<string, unknown> }) {
    const wf = getWorkflow(input.workflow)
    if (!wf) throw new BadRequestException(`unknown workflow ${input.workflow}`)
    return withTenant(this.db, scope, async (tx) => {
      const prefs = await tx
        .select()
        .from(notificationPreference)
        .where(and(eq(notificationPreference.userId, input.userId), eq(notificationPreference.workflow, wf.key)))
      const pref = (c: Channel) => prefs.find((p) => p.channel === c)?.enabled
      const created: string[] = []
      for (const step of wf.steps) {
        if (!shouldDeliver(wf as never, step.channel, pref(step.channel))) continue
        const r = step.render(input.payload)
        const [msg] = await tx
          .insert(notificationMessage)
          .values({ tenantId: scope.tenantId, userId: input.userId, workflow: wf.key, channel: step.channel, title: r.title, body: r.body, actionUrl: r.actionUrl, data: input.payload })
          .returning({ id: notificationMessage.id })
        await enqueueOutbox(tx, { topic: deliverJob.name, payload: { messageId: msg!.id }, tenantId: scope.tenantId })
        created.push(msg!.id)
      }
      return { messages: created }
    })
  }

  /** In-app inbox, newest first, keyset-paginated by id (UUID v7 is time-ordered). */
  async inbox(scope: TenantScope & { userId: string }, opts: { before?: string; limit: number; unreadOnly?: boolean }) {
    return withTenant(this.db, scope, async (tx) => {
      const where = and(
        eq(notificationMessage.userId, scope.userId),
        eq(notificationMessage.channel, "in_app"),
        opts.before ? lt(notificationMessage.id, opts.before) : undefined,
        opts.unreadOnly ? isNull(notificationMessage.readAt) : undefined,
      )
      const items = await tx
        .select({ id: notificationMessage.id, workflow: notificationMessage.workflow, title: notificationMessage.title, body: notificationMessage.body, actionUrl: notificationMessage.actionUrl, readAt: notificationMessage.readAt, createdAt: notificationMessage.createdAt })
        .from(notificationMessage)
        .where(where)
        .orderBy(desc(notificationMessage.id))
        .limit(opts.limit)
      const [{ unread }] = (await tx
        .select({ unread: sql<number>`count(*)::int` })
        .from(notificationMessage)
        .where(and(eq(notificationMessage.userId, scope.userId), eq(notificationMessage.channel, "in_app"), isNull(notificationMessage.readAt)))) as [{ unread: number }]
      return { items, unread, nextCursor: items.length === opts.limit ? items.at(-1)!.id : null }
    })
  }

  async markRead(scope: TenantScope & { userId: string }, id?: string) {
    return withTenant(this.db, scope, async (tx) => {
      const rows = await tx
        .update(notificationMessage)
        .set({ readAt: new Date() })
        .where(and(eq(notificationMessage.userId, scope.userId), isNull(notificationMessage.readAt), id ? eq(notificationMessage.id, id) : undefined))
        .returning({ id: notificationMessage.id })
      if (id && !rows.length) throw new NotFoundException("Notification not found or already read")
      return { updated: rows.length }
    })
  }

  async preferences(scope: TenantScope & { userId: string }) {
    return withTenant(this.db, scope, (tx) =>
      tx.select({ workflow: notificationPreference.workflow, channel: notificationPreference.channel, enabled: notificationPreference.enabled }).from(notificationPreference).where(eq(notificationPreference.userId, scope.userId)),
    )
  }

  async setPreference(scope: TenantScope & { userId: string }, p: { workflow: string; channel: Channel; enabled: boolean }) {
    if (!getWorkflow(p.workflow)) throw new BadRequestException(`unknown workflow ${p.workflow}`)
    return withTenant(this.db, scope, (tx) =>
      tx
        .insert(notificationPreference)
        .values({ tenantId: scope.tenantId, userId: scope.userId, ...p })
        .onConflictDoUpdate({ target: [notificationPreference.tenantId, notificationPreference.userId, notificationPreference.workflow, notificationPreference.channel], set: { enabled: p.enabled } })
        .returning({ workflow: notificationPreference.workflow, channel: notificationPreference.channel, enabled: notificationPreference.enabled }),
    )
  }
}
