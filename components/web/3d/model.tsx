"use client"

import { useLoader, useThree } from "@react-three/fiber"
import { useEffect, useMemo } from "react"
import { Box3, Vector3, type Group } from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js"
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js"

/** Kit GLBs are meshopt-compressed; every loader needs the decoder. */
export function useKitGLTF(url: string) {
  return useLoader(GLTFLoader, url, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder)
  })
}

/**
 * A kit GLB. With `size`, it is centred on the origin and scaled so its largest side equals `size`
 * (viewers); without, it keeps its native units and origin (tile-based kits like Kenney's, used by
 * IsoScene). Cloned per use (skinned meshes included) so one file can appear several times.
 */
export function KitModel({
  url,
  size,
  onReady,
  ...group
}: {
  url: string
  size?: number
  onReady?: () => void
  position?: [number, number, number]
  rotation?: [number, number, number]
}) {
  const gltf = useKitGLTF(url)
  const invalidate = useThree((s) => s.invalidate)
  const object = useMemo(() => {
    const copy = cloneSkinned(gltf.scene) as Group
    if (size === undefined) return copy
    const box = new Box3().setFromObject(copy)
    const dims = box.getSize(new Vector3())
    const scale = size / Math.max(dims.x, dims.y, dims.z, 1e-6)
    const centre = box.getCenter(new Vector3())
    copy.position.sub(centre).multiplyScalar(scale)
    copy.scale.setScalar(scale)
    return copy
  }, [gltf, size])

  useEffect(() => {
    invalidate()
    onReady?.()
  }, [object, invalidate, onReady])

  return (
    <group {...group}>
      <primitive object={object} />
    </group>
  )
}
