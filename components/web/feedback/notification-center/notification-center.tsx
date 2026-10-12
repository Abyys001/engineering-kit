import { Circle } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { groupByDay } from "./group-by-day"
import type { NotificationItem } from "./types"

export interface NotificationCenterProps {
  items: NotificationItem[]
  onMarkAllRead?: () => void
  onItemClick?: (item: NotificationItem) => void
  /** Rendered per item, after the title/description (e.g. a "dismiss" icon button). */
  itemActions?: (item: NotificationItem) => ReactNode
  locale?: string
  now?: Date
  emptyState?: ReactNode
  className?: string
}

function formatTime(date: string | Date, locale: string) {
  const d = typeof date === "string" ? new Date(date) : date
  return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(d)
}

/** Notification list: read/unread, grouped by day, mark-all-read + per-item actions slots. No data fetching. */
export function NotificationCenter({ items, onMarkAllRead, onItemClick, itemActions, locale = "en-US", now, emptyState, className }: NotificationCenterProps) {
  const groups = groupByDay(items, { locale, now })
  const hasUnread = items.some((item) => !item.read)

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {onMarkAllRead && (
        <div className="flex items-center justify-end">
          <Button variant="ghost" size="sm" onClick={onMarkAllRead} disabled={!hasUnread}>
            Mark all as read
          </Button>
        </div>
      )}

      {groups.length === 0 && (emptyState ?? <p className="px-2 py-8 text-center text-caption text-fg-subtle">No notifications.</p>)}

      {groups.map((group) => (
        <div key={group.key} className="flex flex-col gap-1">
          <p className="px-2 text-micro font-medium uppercase tracking-wide text-fg-subtle">{group.label}</p>
          {group.items.map((item) => (
            <div
              key={item.id}
              role={onItemClick ? "button" : undefined}
              tabIndex={onItemClick ? 0 : undefined}
              onClick={() => onItemClick?.(item)}
              onKeyDown={(event) => {
                if (onItemClick && (event.key === "Enter" || event.key === " ")) onItemClick(item)
              }}
              className={cn(
                "flex items-start gap-2 rounded-md px-2 py-2 text-body",
                onItemClick && "cursor-pointer hover:bg-surface-sunken",
                !item.read && "bg-info-subtle/40",
              )}
            >
              {!item.read && <Circle className="mt-1.5 size-2 shrink-0 fill-info text-info" aria-label="Unread" />}
              {item.icon}
              <div className={cn("min-w-0 flex-1", item.read && "ms-4")}>
                <p className="truncate font-medium text-fg">{item.title}</p>
                {item.description && <p className="text-caption text-fg-muted">{item.description}</p>}
                <p className="text-micro text-fg-subtle">{formatTime(item.createdAt, locale)}</p>
              </div>
              {itemActions?.(item)}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
