"use client"

import { useEffect, useRef } from "react"

import { prefersReducedMotion } from "@/hooks/use-in-view"
import { cn } from "@/lib/utils"

type LottieModule = typeof import("lottie-web/build/player/lottie_light")
type AnimationItem = ReturnType<LottieModule["default"]["loadAnimation"]>

export interface LottiePlayerProps {
  /** URL of a kit-original Lottie JSON (third-party LottieFiles content stays in the project). */
  src?: string
  /** Inline animation data instead of `src`. */
  animationData?: object
  loop?: boolean
  autoplay?: boolean
  /** Accessible name. Omit for decorative animations (hidden from assistive tech). */
  label?: string
  /** Frame shown under reduced motion: the last frame suits success states, the first suits loaders. */
  reducedMotionFrame?: "first" | "last"
  className?: string
}

/**
 * Lottie wrapper: lazy-loads the light (SVG-only) renderer, pauses off-screen, and under reduced
 * motion shows a single static frame instead of animating.
 */
export function LottiePlayer({
  src,
  animationData,
  loop = true,
  autoplay = true,
  label,
  reducedMotionFrame = "last",
  className,
}: LottiePlayerProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node || (!src && !animationData)) return
    let anim: AnimationItem | undefined
    let observer: IntersectionObserver | undefined
    let cancelled = false
    const reduced = prefersReducedMotion()

    import("lottie-web/build/player/lottie_light").then(({ default: lottie }) => {
      if (cancelled) return
      anim = lottie.loadAnimation({
        container: node,
        renderer: "svg",
        loop: reduced ? false : loop,
        autoplay: false,
        ...(animationData ? { animationData } : { path: src }),
        rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
      })
      anim.addEventListener("DOMLoaded", () => {
        if (!anim) return
        if (reduced) {
          anim.goToAndStop(reducedMotionFrame === "last" ? anim.totalFrames - 1 : 0, true)
          return
        }
        observer = new IntersectionObserver(([entry]) => {
          if (!entry || !anim) return
          if (entry.isIntersecting && autoplay) anim.play()
          else anim.pause()
        })
        observer.observe(node)
      })
    })

    return () => {
      cancelled = true
      observer?.disconnect()
      anim?.destroy()
    }
  }, [src, animationData, loop, autoplay, reducedMotionFrame])

  return (
    <div
      ref={ref}
      className={cn("inline-block", className)}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  )
}
