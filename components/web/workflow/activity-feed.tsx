import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { Timeline, type TimelineEntry } from "./timeline"

export interface ActivityEntry {
  key: string
  actor: { name: string; avatarUrl?: string }
  /** e.g. "approved the request", "changed status to Payment Received". */
  action: ReactNode
  date: string | Date
  /** Optional before/after diff summary (e.g. a status or field change). */
  diff?: { field: string; from: string; to: string }[]
  tone?: TimelineEntry["tone"]
}

export interface ActivityFeedProps {
  entries: ActivityEntry[]
  formatDate?: (date: string | Date) => string
  className?: string
}

function Avatar({ name, avatarUrl }: ActivityEntry["actor"]) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return avatarUrl ? (
    <img src={avatarUrl} alt="" className="size-5 shrink-0 rounded-full" />
  ) : (
    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-micro font-medium text-brand-subtle-fg" aria-hidden="true">
      {initials}
    </span>
  )
}

/** Audit/activity feed: actor, action, time, optional field diff. Built on `Timeline`. */
export function ActivityFeed({ entries, formatDate, className }: ActivityFeedProps) {
  return (
    <Timeline
      formatDate={formatDate}
      className={className}
      entries={entries.map((entry) => ({
        key: entry.key,
        date: entry.date,
        tone: entry.tone,
        title: (
          <span className="inline-flex items-center gap-1.5">
            <Avatar {...entry.actor} />
            <span className="font-medium">{entry.actor.name}</span>
            <span className="font-normal text-fg-muted">{entry.action}</span>
          </span>
        ),
        description: entry.diff && (
          <dl className={cn("mt-1 flex flex-col gap-0.5")}>
            {entry.diff.map((change) => (
              <div key={change.field} className="flex items-center gap-1.5 font-mono text-micro">
                <dt className="text-fg-subtle">{change.field}:</dt>
                <dd className="text-danger">{change.from}</dd>
                <span aria-hidden="true">→</span>
                <dd className="text-success">{change.to}</dd>
              </div>
            ))}
          </dl>
        ),
      }))}
    />
  )
}
