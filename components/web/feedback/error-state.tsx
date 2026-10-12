import { RotateCw, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
  retryLabel?: string
  className?: string
}

/** Error placeholder with a retry action. No dedicated primitive upstream — composes `empty` + `alert` patterns. */
export function ErrorState({ title = "Something went wrong", description, onRetry, retryLabel = "Try again", className }: ErrorStateProps) {
  return (
    <div className={cn("flex flex-col items-center gap-2 rounded-lg border border-danger-border bg-danger-subtle px-6 py-12 text-center", className)}>
      <TriangleAlert className="size-6 text-danger-subtle-fg" aria-hidden="true" />
      <p className="text-body font-medium text-danger-subtle-fg">{title}</p>
      {description && <p className="max-w-sm text-caption text-danger-subtle-fg/80">{description}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-2">
          <RotateCw className="size-4" />
          {retryLabel}
        </Button>
      )}
    </div>
  )
}
