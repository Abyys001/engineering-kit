"use client"

import { lazy } from "react"

import type { Environment } from "./presets"
import { Frame3D } from "./frame-3d"

const ModelCanvas = lazy(() => import("./model-canvas"))

export interface ModelViewerProps {
  /** GLB URL (kit models are meshopt-compressed; the canvas registers the decoder). */
  src: string
  /** Pre-rendered image shown before load, under reduced motion and without WebGL. Required. */
  poster: string
  /** What the model shows; announced instead of the canvas. */
  alt: string
  environment?: Environment
  assetBase?: string
  autoRotate?: boolean
  /** Drag to orbit (and wheel/pinch zoom). Keep off for decorative heroes. */
  controls?: boolean
  /** Cap on devicePixelRatio; defaults to 1.5 on small/touch screens, 2 elsewhere. */
  dprMax?: number
  className?: string
}

/** GLB viewer: lazy three.js, poster fallback, pauses off-screen, inert under reduced motion. */
export function ModelViewer({ poster, alt, className, ...canvas }: ModelViewerProps) {
  return (
    <Frame3D alt={alt} poster={poster} className={className}>
      {(state) => <ModelCanvas {...canvas} {...state} />}
    </Frame3D>
  )
}
