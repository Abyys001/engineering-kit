"use client"

import { lazy } from "react"

import type { Environment } from "./presets"
import type { IsoItem } from "./iso-layouts"
import { Frame3D } from "./frame-3d"

const IsoCanvas = lazy(() => import("./iso-canvas"))

export interface IsoSceneProps {
  /** Items in tile units; see ISO_LAYOUTS for ready-made domain scenes. */
  items: IsoItem[]
  /** Grid size in tiles (camera framing). */
  size: number
  poster: string
  alt: string
  environment?: Environment
  assetBase?: string
  /** Slow orbit around the scene while visible. */
  drift?: boolean
  dprMax?: number
  className?: string
}

/** Isometric (orthographic) domain scene built from tile-based kit models. */
export function IsoScene({ poster, alt, className, ...canvas }: IsoSceneProps) {
  return (
    <Frame3D alt={alt} poster={poster} className={className}>
      {(state) => <IsoCanvas {...canvas} {...state} />}
    </Frame3D>
  )
}
