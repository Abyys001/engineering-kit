import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface FormSectionProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
}

/** Titled group of fields within a longer form (KYC wizard, pricing editor, settings page). */
export function FormSection({ title, description, children, className }: FormSectionProps) {
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <div>
        <h3 className="text-title text-fg">{title}</h3>
        {description && <p className="mt-0.5 text-caption text-fg-muted">{description}</p>}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}
