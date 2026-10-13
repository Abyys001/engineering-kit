"use client"

import { Suspense, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { use3DGate } from "./use-3d-gate"

/**
 * Shared shell for every 3D component: a labelled figure that always shows `poster`, and swaps to
 * the lazily-loaded canvas only after it has rendered its first frame. 3D never carries meaning on
 * its own: `alt` describes the subject, and the poster is what reduced-motion, no-WebGL and
 * not-yet-visible states show.
 */
export function Frame3D({
  alt,
  poster,
  className,
  children,
}: {
  alt: string
  poster: string
  className?: string
  children: (state: { active: boolean; onReady: () => void }) => ReactNode
}) {
  const { ref, mount, active } = use3DGate<HTMLElement>()
  const [ready, setReady] = useState(false)
  return (
    <figure ref={ref} role="img" aria-label={alt} className={cn("relative isolate overflow-hidden", className)}>
      <img
        src={poster}
        alt=""
        decoding="async"
        className={cn("absolute inset-0 size-full object-contain transition-opacity duration-300", ready && "opacity-0")}
      />
      {mount && (
        <div className={cn("absolute inset-0 transition-opacity duration-300", ready ? "opacity-100" : "opacity-0")}>
          <Suspense fallback={null}>{children({ active, onReady: () => setReady(true) })}</Suspense>
        </div>
      )}
    </figure>
  )
}
