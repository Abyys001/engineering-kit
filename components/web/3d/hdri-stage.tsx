"use client"

import { useLoader, useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { EquirectangularReflectionMapping, PMREMGenerator, type DataTexture } from "three"
import { EXRLoader } from "three/examples/jsm/loaders/EXRLoader.js"
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js"

import { resolveEnvironment, type Environment } from "./presets"

/**
 * Image-based lighting from a kit HDRI. Use inside an r3f `<Canvas>`; `background` also shows the
 * panorama behind the scene (off by default, so the canvas stays transparent over the page).
 */
export function HdriStage({
  environment = "studio",
  assetBase,
  background = false,
  intensity = 1,
}: {
  environment?: Environment
  assetBase?: string
  background?: boolean
  intensity?: number
}) {
  const url = resolveEnvironment(environment, assetBase)
  const Loader = url.toLowerCase().endsWith(".exr") ? EXRLoader : HDRLoader
  const texture = useLoader(Loader, url) as DataTexture
  const { gl, scene, invalidate } = useThree()

  useEffect(() => {
    texture.mapping = EquirectangularReflectionMapping
    const pmrem = new PMREMGenerator(gl)
    const envMap = pmrem.fromEquirectangular(texture).texture
    scene.environment = envMap
    scene.environmentIntensity = intensity
    if (background) scene.background = envMap
    invalidate()
    return () => {
      scene.environment = null
      if (background) scene.background = null
      envMap.dispose()
      pmrem.dispose()
    }
  }, [texture, gl, scene, background, intensity, invalidate])

  return null
}
