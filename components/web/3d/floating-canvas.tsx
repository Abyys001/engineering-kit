"use client"

import { Canvas, useFrame } from "@react-three/fiber"
import { Suspense, useEffect, useRef, type ReactNode } from "react"
import type { Group } from "three"

import { hasFinePointer } from "@/hooks/use-in-view"

import type { FloatingObject } from "./floating-objects"
import { HdriStage } from "./hdri-stage"
import { KitModel } from "./model"
import { resolveAsset, type Environment } from "./presets"
import { dprCap } from "./use-3d-gate"

function Bob({ index, children }: { index: number; children: ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    const g = ref.current
    if (!g) return
    const t = clock.elapsedTime + index * 1.7
    g.position.y = Math.sin(t * 0.9) * 0.08
    g.rotation.y = Math.sin(t * 0.4) * 0.35
    g.rotation.z = Math.sin(t * 0.6) * 0.05
  })
  return <group ref={ref}>{children}</group>
}

function Parallax() {
  const target = useRef({ x: 0, y: 0 })
  useEffect(() => {
    if (!hasFinePointer()) return
    const onMove = (e: PointerEvent) => {
      target.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 }
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [])
  useFrame(({ camera }) => {
    camera.position.x += (target.current.x * 0.3 - camera.position.x) * 0.05
    camera.position.y += (-target.current.y * 0.2 - camera.position.y) * 0.05
    camera.lookAt(0, 0, 0)
  })
  return null
}

/** Lazy chunk behind FloatingObjects. */
export default function FloatingCanvas({
  objects,
  environment = "studio",
  assetBase,
  dprMax,
  active,
  onReady,
}: {
  objects: FloatingObject[]
  environment?: Environment
  assetBase?: string
  dprMax?: number
  active: boolean
  onReady: () => void
}) {
  return (
    <Canvas frameloop={active ? "always" : "never"} dpr={[1, dprCap(dprMax)]} camera={{ fov: 30, position: [0, 0, 5] }} gl={{ alpha: true, antialias: true }}>
      <HdriStage environment={environment} assetBase={assetBase} />
      <Parallax />
      <Suspense fallback={null}>
        {objects.map((o, i) => (
          <group key={`${o.src}-${i}`} position={o.position}>
            <Bob index={i}>
              <KitModel url={resolveAsset(o.src, assetBase)} size={o.size ?? 1} onReady={i === objects.length - 1 ? onReady : undefined} />
            </Bob>
          </group>
        ))}
      </Suspense>
    </Canvas>
  )
}
