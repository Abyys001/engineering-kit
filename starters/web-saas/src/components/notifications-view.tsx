"use client"

import { useQueryClient } from "@tanstack/react-query"
import { BellOff, CheckCheck } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorState } from "@/components/feedback/error-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  useNotificationsControllerInboxInfinite,
  useNotificationsControllerPreferences,
  useNotificationsControllerRead,
  useNotificationsControllerReadAll,
  useNotificationsControllerSetPreference,
  useNotificationsControllerWorkflows,
} from "~/api/generated/notifications/notifications"
import type { NotificationsControllerSetPreferenceBodyChannel } from "~/api/model"
import { cn } from "@/lib/utils"
import { invalidatePath } from "~/lib/query"
import { usePermissions } from "~/lib/permissions"

const CHANNEL_LABEL: Record<string, string> = { in_app: "In app", email: "Email", push: "Push" }

export function NotificationsView() {
  const client = useQueryClient()
  const perms = usePermissions()
  const canUpdate = perms.can("notification:update")
  const inbox = useNotificationsControllerInboxInfinite(
    { limit: 20 },
    { query: { initialPageParam: undefined as string | undefined, getNextPageParam: (last) => last.nextCursor ?? undefined } },
  )
  const read = useNotificationsControllerRead()
  const readAll = useNotificationsControllerReadAll()
  const items = inbox.data?.pages.flatMap((p) => p.items) ?? []
  const unread = inbox.data?.pages[0]?.unread ?? 0

  const refresh = () => invalidatePath(client, "/notifications")
  const onError = (e: Error) => toast.error(e.message)

  return (
    <div className="flex flex-col gap-14">
      <section className="flex flex-col gap-6" aria-labelledby="inbox-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 id="inbox-heading" className="font-display text-[length:var(--xf-text-display)] leading-tight font-semibold">
              Inbox
            </h1>
            <p className="mt-1 text-body-lg text-fg-muted">{unread > 0 ? `${unread} unread` : "You are all caught up."}</p>
          </div>
          {canUpdate && unread > 0 && (
            <Button variant="outline" loading={readAll.isPending} onClick={() => readAll.mutate(undefined, { onSuccess: refresh, onError })}>
              <CheckCheck /> Mark all read
            </Button>
          )}
        </div>

        {inbox.isPending ? (
          <Skeleton className="h-24 rounded-xl" />
        ) : inbox.isError ? (
          <ErrorState title="Could not load notifications" description={inbox.error.message} onRetry={() => void inbox.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState icon={<BellOff className="size-8" aria-hidden="true" />} title="Nothing here yet" description="Updates about your projects and files will show up in this inbox." />
        ) : (
          <>
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {items.map((n) => (
                <li key={n.id} className="flex items-start gap-4 px-6 py-5" data-unread={!n.readAt}>
                  <span className={cn("mt-2 size-2 shrink-0 rounded-full", n.readAt ? "bg-transparent" : "bg-primary")} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-body", !n.readAt && "font-semibold")}>{n.title}</p>
                    <p className="mt-0.5 text-caption text-fg-muted">{n.body}</p>
                    <p className="mt-1 text-micro text-fg-subtle">{new Date(n.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                  {canUpdate && !n.readAt && (
                    <Button size="sm" variant="ghost" onClick={() => read.mutate({ id: n.id }, { onSuccess: refresh, onError })}>
                      Mark read
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            {inbox.hasNextPage && (
              <Button variant="outline" className="self-center" loading={inbox.isFetchingNextPage} onClick={() => void inbox.fetchNextPage()}>
                Load more
              </Button>
            )}
          </>
        )}
      </section>

      <Preferences canUpdate={canUpdate} />
    </div>
  )
}

function Preferences({ canUpdate }: { canUpdate: boolean }) {
  const client = useQueryClient()
  const workflows = useNotificationsControllerWorkflows()
  const prefs = useNotificationsControllerPreferences()
  const set = useNotificationsControllerSetPreference()

  // No stored row means the default: delivered.
  const enabled = (workflow: string, channel: string) => prefs.data?.find((p) => p.workflow === workflow && p.channel === channel)?.enabled ?? true

  return (
    <section className="flex flex-col gap-4" aria-labelledby="prefs-heading">
      <h2 id="prefs-heading" className="font-display text-title-lg font-semibold">
        Preferences
      </h2>
      {workflows.data?.length === 0 && <p className="text-caption text-fg-muted">No notification types are configured.</p>}
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {workflows.data?.map((w) => (
          <li key={w.key} className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
            <span className="font-medium">{w.name}</span>
            <div className="flex gap-6">
              {w.channels.map((channel) => (
                <div key={channel} className="flex items-center gap-2 text-caption">
                  <Switch
                    size="sm"
                    checked={enabled(w.key, channel)}
                    disabled={!canUpdate || set.isPending}
                    aria-label={`${w.name} via ${CHANNEL_LABEL[channel] ?? channel}`}
                    onCheckedChange={(checked) =>
                      set.mutate(
                        { data: { workflow: w.key, channel: channel as NotificationsControllerSetPreferenceBodyChannel, enabled: checked } },
                        { onSuccess: () => invalidatePath(client, "/notifications/preferences"), onError: (e) => toast.error(e.message) },
                      )
                    }
                  />
                  <span aria-hidden="true">{CHANNEL_LABEL[channel] ?? channel}</span>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
