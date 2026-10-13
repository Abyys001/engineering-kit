"use client"

import { useThree } from "@react-three/fiber"
import { useLayoutEffect } from "react"

/** Isometric camera: 45° yaw, 35.264° elevation (true isometric), orthographic. */
export function isoCamera(size: number) {
  const d = size * 2
  return { position: [d, d * 0.8165, d] as [number, number, number], zoom: 1, near: -100, far: 200 }
}

/** Lighting tuned for the pastel colormaps of tile kits; shared by IsoScene and the poster renderer. */
export const ISO_LIGHT = { environmentIntensity: 0.75, sun: 0.5 }

/**
 * Zooms the orthographic camera so a size×size tile grid fills the canvas. An isometric square
 * projects to ~1.41·size wide and ~0.82·size tall (plus object height), hence the factors.
 */
export function IsoFit({ size, margin = 1.15 }: { size: number; margin?: number }) {
  const { camera, size: viewport, invalidate } = useThree()
  useLayoutEffect(() => {
    camera.zoom = Math.min(viewport.width / (size * 1.414 * margin), viewport.height / (size * 1.0 * margin))
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, viewport.width, viewport.height, size, margin, invalidate])
  return null
}
