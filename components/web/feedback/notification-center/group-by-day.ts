import type { NotificationItem } from "./types"

export interface NotificationGroup {
  /** ISO date (yyyy-mm-dd) in the local timezone — a stable grouping key independent of `label`. */
  key: string
  label: string
  items: NotificationItem[]
}

function localDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

/**
 * Groups already-sorted-descending notifications by calendar day, labelling today/yesterday
 * specially. Pass a `now` for deterministic tests.
 */
export function groupByDay(items: NotificationItem[], options: { locale?: string; now?: Date } = {}): NotificationGroup[] {
  const { locale = "en-US", now = new Date() } = options
  const todayKey = localDateKey(now)
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayKey = localDateKey(yesterday)

  const groups = new Map<string, NotificationGroup>()

  for (const item of items) {
    const date = typeof item.createdAt === "string" ? new Date(item.createdAt) : item.createdAt
    const key = localDateKey(date)
    if (!groups.has(key)) {
      const label =
        key === todayKey ? "Today" : key === yesterdayKey ? "Yesterday" : new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(date)
      groups.set(key, { key, label, items: [] })
    }
    groups.get(key)!.items.push(item)
  }

  return Array.from(groups.values())
}
