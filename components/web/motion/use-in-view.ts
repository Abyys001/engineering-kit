"use client"

import { useEffect, useRef, useState, type ComponentType, type HTMLAttributes, type RefAttributes } from "react"

/** True once the element has entered the viewport. */
export function useInView<T extends Element>({ rootMargin = "0px 0px -12% 0px", once = true } = {}) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.isIntersecting) {
          setInView(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin, once])

  return [ref, inView] as const
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function hasFinePointer() {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches
}

/**
 * HTML tags the motion wrappers may render as. A closed union (not `ElementType`) because libraries
 * that extend JSX (e.g. @react-three/fiber's <mesh>) collapse `ElementType` props to `never`.
 */
export type MotionTag = "div" | "section" | "article" | "aside" | "header" | "footer" | "main" | "li" | "span" | "a" | "figure"

/** What a MotionTag renders as: any HTML element, typed with HTMLElement props and ref. */
export type MotionElement = ComponentType<HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & Record<string, unknown>>
