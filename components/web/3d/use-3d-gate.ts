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
 * - `mount`: latched true (in idle time) the first time the element nears the viewport, and never under reduced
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
    let idle: number | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        setActive(entry.isIntersecting)
        // Mount in idle time so parsing three.js never competes with first paint and input.
        if (entry.isIntersecting && idle === undefined) idle = whenIdle(() => setMount(true))
      },
      { rootMargin },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      if (idle !== undefined) cancelIdle(idle)
    }
  }, [rootMargin])

  return { ref, mount, active }
}

const whenIdle = (fn: () => void): number =>
  typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(fn, { timeout: 2_000 }) : window.setTimeout(fn, 200)
const cancelIdle = (id: number) => (typeof window.cancelIdleCallback === "function" ? window.cancelIdleCallback(id) : window.clearTimeout(id))

/** DPR cap: 1.5 on small/touch screens (fill-rate bound), 2 elsewhere. */
export function dprCap(max?: number) {
  if (max) return max
  if (typeof window === "undefined") return 1.5
  return window.matchMedia("(max-width: 768px), (pointer: coarse)").matches ? 1.5 : 2
}
