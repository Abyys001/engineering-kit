import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

/** No-data placeholder: icon, title, description, optional primary action. Document as a thin
 * wrapper over `@/components/ui/empty` when the product only needs the bare shadcn pattern —
 * this version adds the `action` slot as a distinct, always-bottom element for consistency. */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-6 py-12 text-center", className)}>
      {icon && <div className="text-fg-subtle">{icon}</div>}
      <p className="text-body font-medium text-fg">{title}</p>
      {description && <p className="max-w-sm text-caption text-fg-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
