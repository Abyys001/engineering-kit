import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface DescriptionListItem {
  key: string
  label: string
  value: ReactNode
  /** Span both columns (e.g. a long note field) in the 2-column layout. */
  fullWidth?: boolean
}

export interface DescriptionListProps {
  items: DescriptionListItem[]
  columns?: 1 | 2
  className?: string
}

/** Label/value pairs for a request or record detail view. */
export function DescriptionList({ items, columns = 2, className }: DescriptionListProps) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-3", columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1", className)}>
      {items.map((item) => (
        <div key={item.key} className={cn("flex flex-col gap-0.5", item.fullWidth && "sm:col-span-2")}>
          <dt className="text-caption text-fg-subtle">{item.label}</dt>
          <dd className="text-body text-fg">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
