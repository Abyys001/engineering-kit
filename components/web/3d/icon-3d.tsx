"use client"

import type { CSSProperties } from "react"

import { PointerSurface } from "@/components/motion/pointer-surface"
import { cn } from "@/lib/utils"

import { resolveAsset } from "./presets"

export interface Icon3DProps {
  /**
   * Kit 3D icon path without size/extension, relative to the asset base, e.g.
   * `icons-3d/3dicons/rocket-clay` or `icons-3d/fluent-emoji/party-popper`.
   * Files are expected as `<name>-{128,256}.{avif,webp}`.
   */
  name: string
  /** Rendered CSS size in px; 128 and 256 sources cover 1x/2x up to 128 px. */
  size?: number
  /** Empty string (default) = decorative. Pass text only when the icon is the sole carrier of meaning. */
  alt?: string
  /** Tilt toward the pointer on hover (fine pointers only; static under reduced motion). */
  tilt?: boolean
  assetBase?: string
  className?: string
}

/**
 * Pre-rendered 3D icon (no WebGL): AVIF with WebP fallback, lazy decoded, optional pointer tilt
 * driven by PointerSurface's CSS variables — so it costs no JS per frame.
 */
export function Icon3D({ name, size = 96, alt = "", tilt = true, assetBase, className }: Icon3DProps) {
  const base = resolveAsset(name, assetBase)
  const srcSet = (ext: string) => `${base}-128.${ext} 1x, ${base}-256.${ext} 2x`
  const picture = (
    <picture>
      <source type="image/avif" srcSet={srcSet("avif")} />
      <img
        src={`${base}-256.webp`}
        srcSet={srcSet("webp")}
        width={size}
        height={size}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="block select-none"
        style={{ width: size, height: size }}
      />
    </picture>
  )
  if (!tilt) return <span className={cn("inline-block", className)}>{picture}</span>
  return (
    <PointerSurface
      className={cn("inline-block [perspective:600px]", className)}
      style={{ width: size, height: size } as CSSProperties}
    >
      <span className="block transition-transform duration-200 ease-out [transform:rotateX(calc(var(--py,0)*-12deg))_rotateY(calc(var(--px,0)*12deg))_scale(calc(1+var(--px,0)*var(--px,0)*0.02+var(--py,0)*var(--py,0)*0.02))] motion-reduce:transform-none">
        {picture}
      </span>
    </PointerSurface>
  )
}
