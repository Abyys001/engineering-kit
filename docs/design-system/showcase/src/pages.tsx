import type { ComponentType } from "react"

import { Demo3D } from "./demo-3d"

export type Page = { id: string; title: string; Component: ComponentType }

export const pages: Page[] = [{ id: "3d", title: "3D components", Component: Demo3D }]
