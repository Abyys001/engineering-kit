"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Suspense, useEffect, useRef, type ReactNode } from "react"
import type { Group } from "three"

import { HdriStage } from "./hdri-stage"
import { ISO_LIGHT, IsoFit, isoCamera } from "./iso-fit"
import type { IsoItem } from "./iso-layouts"
import { KitModel } from "./model"
import { resolveAsset, type Environment } from "./presets"
import { dprCap } from "./use-3d-gate"

function Drift({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame((_, delta) => {
    if (enabled && ref.current) ref.current.rotation.y += delta * 0.08
  })
  return <group ref={ref}>{children}</group>
}

function Ready({ onReady }: { onReady: () => void }) {
  const invalidate = useThree((s) => s.invalidate)
  // Rendered after every model inside the same Suspense boundary has loaded.
  useEffect(() => {
    invalidate()
    onReady()
  }, [invalidate, onReady])
  return null
}

/** Lazy chunk behind IsoScene. Classic isometric view: orthographic camera at 35.264° elevation. */
export default function IsoCanvas({
  items,
  size,
  environment = "daylight",
  assetBase,
  drift = false,
  dprMax,
  active,
  onReady,
}: {
  items: IsoItem[]
  size: number
  environment?: Environment
  assetBase?: string
  drift?: boolean
  dprMax?: number
  active: boolean
  onReady: () => void
}) {
  return (
    <Canvas
      orthographic
      frameloop={!active ? "never" : drift ? "always" : "demand"}
      dpr={[1, dprCap(dprMax)]}
      camera={isoCamera(size)}
      gl={{ alpha: true, antialias: true }}
    >
      <IsoFit size={size} />
      <HdriStage environment={environment} assetBase={assetBase} intensity={ISO_LIGHT.environmentIntensity} />
      <directionalLight position={[4, 8, 2]} intensity={ISO_LIGHT.sun} />
      <Suspense fallback={null}>
        <Drift enabled={drift}>
          {items.map((item, i) => (
            <group key={`${item.src}-${i}`} position={[item.x, 0, item.z]} rotation={[0, ((item.turn ?? 0) * Math.PI) / 2, 0]} scale={item.scale ?? 1}>
              <KitModel url={resolveAsset(item.src, assetBase)} />
            </group>
          ))}
        </Drift>
        <Ready onReady={onReady} />
      </Suspense>
    </Canvas>
  )
}
