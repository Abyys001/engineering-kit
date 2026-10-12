import type { ReactNode } from "react"

export interface BulkActionBarProps {
  count: number
  children: ReactNode
}

/** Floats above the table when rows are selected; `children` are the action buttons. */
export function BulkActionBar({ count, children }: BulkActionBarProps) {
  return (
    <div role="toolbar" aria-label="Bulk actions" className="flex items-center justify-between gap-4 rounded-md border border-brand bg-brand-subtle px-3 py-2">
      <span className="text-caption font-medium text-brand-subtle-fg">
        {count} selected
      </span>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}
