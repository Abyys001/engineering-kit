"use client"

import { useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"

/** Minimal orbit controls (drag to rotate, no pan, bounded zoom) that work with `frameloop="demand"`. */
export function Orbit({ zoom = true }: { zoom?: boolean }) {
  const { camera, gl, invalidate } = useThree()
  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement)
    controls.enablePan = false
    controls.enableZoom = zoom
    controls.minDistance = 1.5
    controls.maxDistance = 8
    controls.enableDamping = false
    const onChange = () => invalidate()
    controls.addEventListener("change", onChange)
    return () => {
      controls.removeEventListener("change", onChange)
      controls.dispose()
    }
  }, [camera, gl, invalidate, zoom])
  return null
}
