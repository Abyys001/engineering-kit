/**
 * Kit HDRI presets (assets/3d/hdri). Paths are relative to where the project serves kit assets,
 * e.g. copy `assets/3d` to `public/3d` and keep the default `assetBase="/"`.
 */
export const HDRI_PRESETS = {
  studio: "3d/hdri/studio-softbox-neutral-1k.exr",
  "studio-bright": "3d/hdri/studio-photo-bright-1k.exr",
  "studio-warm": "3d/hdri/studio-warm-wood-1k.exr",
  daylight: "3d/hdri/daylight-partly-cloudy-1k.hdr",
  overcast: "3d/hdri/overcast-soft-1k.hdr",
  dusk: "3d/hdri/dusk-sunset-sky-1k.hdr",
  dawn: "3d/hdri/dawn-warm-1k.exr",
  interior: "3d/hdri/interior-lounge-1k.exr",
} as const

export type HdriPreset = keyof typeof HDRI_PRESETS

/** A preset name or an explicit .hdr/.exr URL. */
export type Environment = HdriPreset | (string & {})

export function resolveAsset(path: string, assetBase = "/") {
  if (/^(https?:|data:|blob:|\/)/.test(path)) return path
  return `${assetBase.replace(/\/?$/, "/")}${path}`
}

export function resolveEnvironment(environment: Environment, assetBase = "/") {
  const path = environment in HDRI_PRESETS ? HDRI_PRESETS[environment as HdriPreset] : environment
  return resolveAsset(path, assetBase)
}

/**
 * Default product view shared by ModelViewer and the poster renderer, so the pre-rendered poster and
 * the live canvas line up when one cross-fades into the other.
 */
export const PRODUCT_VIEW = {
  fov: 32,
  camera: [0, 0.4, 3.2] as [number, number, number],
  /** Largest model side in scene units. */
  size: 1.3,
  /** Three-quarter view. */
  rotation: [0.18, -0.6, 0] as [number, number, number],
}
