"use client"

import { Canvas, useFrame } from "@react-three/fiber"
import { useRef, type ReactNode } from "react"
import type { Group } from "three"

import { HdriStage } from "./hdri-stage"
import { KitModel } from "./model"
import { Orbit } from "./orbit"
import { PRODUCT_VIEW, type Environment } from "./presets"
import { dprCap } from "./use-3d-gate"

function Spin({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame((_, delta) => {
    if (enabled && ref.current) ref.current.rotation.y += delta * 0.4
  })
  return <group ref={ref}>{children}</group>
}

/** Lazy chunk behind ModelViewer / ProductTurntable: the only place three.js is imported for them. */
export default function ModelCanvas({
  src,
  environment = "studio",
  assetBase,
  autoRotate = false,
  controls = false,
  dprMax,
  active,
  onReady,
}: {
  src: string
  environment?: Environment
  assetBase?: string
  autoRotate?: boolean
  controls?: boolean
  dprMax?: number
  active: boolean
  onReady: () => void
}) {
  // "demand" renders only on change (orbit, load); auto-rotate needs a running loop while visible.
  const frameloop = !active ? "never" : autoRotate ? "always" : "demand"
  return (
    <Canvas frameloop={frameloop} dpr={[1, dprCap(dprMax)]} camera={{ fov: PRODUCT_VIEW.fov, position: PRODUCT_VIEW.camera }} gl={{ alpha: true, antialias: true }}>
      <HdriStage environment={environment} assetBase={assetBase} />
      <Spin enabled={autoRotate}>
        <group rotation={PRODUCT_VIEW.rotation}>
          <KitModel url={src} size={PRODUCT_VIEW.size} onReady={onReady} />
        </group>
      </Spin>
      {controls && <Orbit />}
    </Canvas>
  )
}
