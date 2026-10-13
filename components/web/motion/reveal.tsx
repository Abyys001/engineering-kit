"use client"

import type { CSSProperties, ReactNode } from "react"

import { useInView, type MotionElement, type MotionTag } from "@/hooks/use-in-view"
import { cn } from "@/lib/utils"

/**
 * Fades/slides children in once visible. Content is visible without JS and under
 * reduced motion: the hidden state only applies while `data-reveal="pending"`.
 */
export function Reveal({
  as = "div",
  children,
  className,
  delay = 0,
  variant = "up",
  style,
}: {
  as?: MotionTag
  children: ReactNode
  className?: string
  delay?: number
  variant?: "up" | "left" | "right" | "scale" | "fade"
  style?: CSSProperties
}) {
  const [ref, inView] = useInView<HTMLElement>()
  // Every MotionTag element takes HTMLElement props, so one concrete tag type covers them all.
  const Tag = as as unknown as MotionElement
  return (
    <Tag
      ref={ref}
      data-reveal={inView ? "done" : "pending"}
      data-variant={variant}
      className={cn("reveal-io", className)}
      style={{ ...style, "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
