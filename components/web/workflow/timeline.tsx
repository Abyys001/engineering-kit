// Layout pattern (connector line via a group + relative indicator) adapted from
// Origin UI's timeline.tsx (MIT) sources/web/originui@f4f366a — rebuilt data-driven (entries[])
// instead of the upstream's step-indexed compound-component API, and ported off Radix Slot.
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface TimelineEntry {
  key: string
  /** ISO string or Date; formatting is the caller's job via `formatDate`. */
  date: string | Date
  title: ReactNode
  description?: ReactNode
  /** Dot colour: success/danger/etc, defaults to neutral. */
  tone?: "neutral" | "success" | "warning" | "danger" | "info"
  icon?: ReactNode
}

export interface TimelineProps {
  entries: TimelineEntry[]
  formatDate?: (date: string | Date) => string
  className?: string
}

const DOT_TONE: Record<NonNullable<TimelineEntry["tone"]>, string> = {
  neutral: "border-border bg-surface",
  success: "border-success bg-success-subtle",
  warning: "border-warning bg-warning-subtle",
  danger: "border-danger bg-danger-subtle",
  info: "border-info bg-info-subtle",
}

function defaultFormatDate(date: string | Date) {
  const d = typeof date === "string" ? new Date(date) : date
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(d)
}

/** Vertical timeline for audit/activity history: title, optional description, dated entries. */
export function Timeline({ entries, formatDate = defaultFormatDate, className }: TimelineProps) {
  return (
    <ol className={cn("relative flex flex-col ps-6", className)}>
      {entries.map((entry, index) => (
        <li key={entry.key} className={cn("relative", index !== entries.length - 1 && "pb-6")}>
          {index !== entries.length - 1 && (
            <span className="absolute top-4 start-[-1.125rem] h-full w-0.5 bg-border" aria-hidden="true" />
          )}
          <span
            className={cn(
              "absolute top-0.5 start-[-1.375rem] flex size-4 items-center justify-center rounded-full border-2",
              DOT_TONE[entry.tone ?? "neutral"],
            )}
            aria-hidden="true"
          >
            {entry.icon}
          </span>
          <time dateTime={typeof entry.date === "string" ? entry.date : entry.date.toISOString()} className="mb-0.5 block text-micro font-medium text-fg-subtle">
            {formatDate(entry.date)}
          </time>
          <p className="text-body font-medium text-fg">{entry.title}</p>
          {entry.description && <div className="text-caption text-fg-muted">{entry.description}</div>}
        </li>
      ))}
    </ol>
  )
}
