"use client"

import { useEffect, useRef, useState } from "react"

import { prefersReducedMotion } from "@/hooks/use-in-view"

let webglSupport: boolean | undefined

export function supportsWebGL() {
  if (webglSupport !== undefined) return webglSupport
  if (typeof document === "undefined") return false
  try {
    const canvas = document.createElement("canvas")
    webglSupport = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"))
  } catch {
    webglSupport = false
  }
  return webglSupport
}

/**
 * Decides whether a 3D canvas may exist and whether it should be rendering.
 * - `mount`: latched true the first time the element nears the viewport, and never under reduced
 *   motion or without WebGL (the poster stays instead), so three.js is only fetched when needed.
 * - `active`: the element is currently on screen; canvases stop their frame loop when false.
 */
export function use3DGate<T extends Element>(rootMargin = "200px") {
  const ref = useRef<T>(null)
  const [mount, setMount] = useState(false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || prefersReducedMotion() || !supportsWebGL()) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        setActive(entry.isIntersecting)
        if (entry.isIntersecting) setMount(true)
      },
      { rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin])

  return { ref, mount, active }
}

/** DPR cap: 1.5 on small/touch screens (fill-rate bound), 2 elsewhere. */
export function dprCap(max?: number) {
  if (max) return max
  if (typeof window === "undefined") return 1.5
  return window.matchMedia("(max-width: 768px), (pointer: coarse)").matches ? 1.5 : 2
}
