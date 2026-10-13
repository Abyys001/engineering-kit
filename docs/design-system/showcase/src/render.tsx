// Headless poster renderer for scripts/render-posters.mjs. Not part of the showcase UI.
// Query: ?model=<asset path>&env=<preset|url>&yaw=<rad>&pitch=<rad>&size=<units>
//        or ?layout=<ISO_LAYOUTS id>
import { Canvas, useThree } from "@react-three/fiber"
import { Suspense, useEffect } from "react"
import { createRoot } from "react-dom/client"

import { HdriStage } from "./kit/3d/hdri-stage"
import { ISO_LIGHT, IsoFit, isoCamera } from "./kit/3d/iso-fit"
import { ISO_LAYOUTS } from "./kit/3d/iso-layouts"
import { KitModel } from "./kit/3d/model"
import { PRODUCT_VIEW, resolveAsset, type Environment } from "./kit/3d/presets"

declare global {
  interface Window {
    __renderReady?: boolean
  }
}

const q = new URLSearchParams(window.location.search)
const env = (q.get("env") ?? "studio") as Environment

function Done() {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    // Two frames: the first uploads textures, the second is the clean one Playwright screenshots.
    requestAnimationFrame(() => {
      gl.render(scene, camera)
      requestAnimationFrame(() => {
        window.__renderReady = true
      })
    })
  }, [gl, scene, camera])
  return null
}

function ModelScene() {
  const yaw = Number(q.get("yaw") ?? PRODUCT_VIEW.rotation[1])
  const pitch = Number(q.get("pitch") ?? PRODUCT_VIEW.rotation[0])
  return (
    <Canvas gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} dpr={1} camera={{ fov: PRODUCT_VIEW.fov, position: PRODUCT_VIEW.camera }}>
      <HdriStage environment={env} />
      <Suspense fallback={null}>
        <group rotation={[pitch, yaw, 0]}>
          <KitModel url={resolveAsset(q.get("model") ?? "")} size={Number(q.get("size") ?? PRODUCT_VIEW.size)} />
        </group>
        <Done />
      </Suspense>
    </Canvas>
  )
}

function LayoutScene() {
  const layout = ISO_LAYOUTS[q.get("layout") as keyof typeof ISO_LAYOUTS]
  return (
    <Canvas
      orthographic
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      dpr={1}
      camera={isoCamera(layout.size)}
    >
      <IsoFit size={layout.size} />
      <HdriStage environment={env === "studio" ? "daylight" : env} intensity={ISO_LIGHT.environmentIntensity} />
      <directionalLight position={[4, 8, 2]} intensity={ISO_LIGHT.sun} />
      <Suspense fallback={null}>
        {layout.items.map((item, i) => (
          <group key={i} position={[item.x, 0, item.z]} rotation={[0, ((item.turn ?? 0) * Math.PI) / 2, 0]} scale={item.scale ?? 1}>
            <KitModel url={resolveAsset(item.src)} />
          </group>
        ))}
        <Done />
      </Suspense>
    </Canvas>
  )
}

const root = document.getElementById("root")
if (root) createRoot(root).render(q.get("layout") ? <LayoutScene /> : <ModelScene />)
