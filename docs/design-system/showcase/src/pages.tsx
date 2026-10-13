import type { ComponentType } from "react"

import { Demo3D } from "./demo-3d"
import { PRESETS, PresetBoard } from "./presets/preset-board"

export type Page = { id: string; title: string; Component: ComponentType }

export const pages: Page[] = [
  { id: "3d", title: "3D components", Component: Demo3D },
  ...PRESETS.map((meta) => ({
    id: `preset/${meta.id}`,
    title: `Preset: ${meta.title}`,
    Component: () => <PresetBoard meta={meta} />,
  })),
]
