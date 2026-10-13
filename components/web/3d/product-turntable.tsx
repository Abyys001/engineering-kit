"use client"

import { cn } from "@/lib/utils"

import { ModelViewer, type ModelViewerProps } from "./model-viewer"

/**
 * A product slowly turning on a soft contact shadow, for product pages and pricing heroes.
 * Decorative motion only: no controls, and a still poster under reduced motion.
 */
export function ProductTurntable({ className, ...props }: Omit<ModelViewerProps, "autoRotate" | "controls">) {
  return (
    <div className={cn("relative", className)}>
      <ModelViewer {...props} autoRotate controls={false} className="size-full" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[20%] bottom-[6%] h-[8%] rounded-[50%] bg-black/20 blur-xl dark:bg-black/50"
      />
    </div>
  )
}
