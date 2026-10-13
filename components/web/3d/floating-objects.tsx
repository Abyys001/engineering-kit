"use client"

import { lazy } from "react"

import type { Environment } from "./presets"
import { Frame3D } from "./frame-3d"

const FloatingCanvas = lazy(() => import("./floating-canvas"))

export interface FloatingObject {
  src: string
  position: [number, number, number]
  /** Largest side in scene units. */
  size?: number
}

export interface FloatingObjectsProps {
  objects: FloatingObject[]
  poster: string
  alt: string
  environment?: Environment
  assetBase?: string
  dprMax?: number
  className?: string
}

/** Marketing hero: a few kit models bobbing gently, with a slight pointer parallax on fine pointers. */
export function FloatingObjects({ poster, alt, className, ...canvas }: FloatingObjectsProps) {
  return (
    <Frame3D alt={alt} poster={poster} className={className}>
      {(state) => <FloatingCanvas {...canvas} {...state} />}
    </Frame3D>
  )
}
