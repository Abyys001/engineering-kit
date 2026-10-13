"use client"

import type { ReactNode } from "react"

import { useInView, type MotionElement, type MotionTag } from "@/hooks/use-in-view"
import { cn } from "@/lib/utils"

/** Pauses continuous CSS animations inside it while it is off-screen, so idle sections cost no CPU. */
export function LiveRegion({
  as = "div",
  className,
  children,
  ...rest
}: { as?: MotionTag; className?: string; children: ReactNode } & Record<string, unknown>) {
  const [ref, inView] = useInView<HTMLElement>({ rootMargin: "120px 0px", once: false })
  // Every MotionTag element takes HTMLElement props, so one concrete tag type covers them all.
  const Tag = as as unknown as MotionElement
  return (
    <Tag ref={ref} data-live={inView ? "on" : "off"} className={cn(className)} {...rest}>
      {children}
    </Tag>
  )
}
