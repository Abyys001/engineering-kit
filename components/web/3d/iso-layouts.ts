/**
 * Ready-made isometric domain scenes built from kit Kenney packs (assets/3d/models/stylized/kenney).
 * Coordinates are in tiles (1 unit); rotation is in quarter turns. Paths are relative to the asset base.
 */
export interface IsoItem {
  src: string
  x: number
  z: number
  /** Quarter turns around Y (0–3). */
  turn?: number
  scale?: number
}

export interface IsoLayout {
  id: string
  title: string
  /** Square grid size in tiles, used for camera framing and the floor. */
  size: number
  items: IsoItem[]
}

const k = (pack: string, name: string) => `3d/models/stylized/kenney/${pack}/${name}.glb`

export const ISO_LAYOUTS: Record<"logistics-yard" | "hotel-lobby" | "retail-store", IsoLayout> = {
  "logistics-yard": {
    id: "logistics-yard",
    title: "Logistics yard",
    size: 6,
    items: [
      { src: k("city-kit-roads", "road-straight"), x: -1, z: -2 },
      { src: k("city-kit-roads", "road-straight"), x: -1, z: -1 },
      { src: k("city-kit-roads", "road-intersection"), x: -1, z: 0, turn: 1 },
      { src: k("city-kit-roads", "road-straight"), x: -1, z: 1 },
      { src: k("city-kit-roads", "road-straight"), x: 0, z: 0, turn: 1 },
      { src: k("city-kit-roads", "road-end"), x: 1, z: 0, turn: 1 },
      { src: k("city-kit-industrial", "building-d"), x: 1.5, z: -1.6 },
      { src: k("car-kit", "truck"), x: -1, z: -1.4, scale: 0.35 },
      { src: k("car-kit", "delivery"), x: 0.2, z: 0, turn: 1, scale: 0.35 },
      { src: k("car-kit", "van"), x: -1, z: 1, turn: 2, scale: 0.35 },
      { src: k("car-kit", "box"), x: 1.6, z: 0.9, scale: 0.4 },
      { src: k("city-kit-roads", "construction-cone"), x: 0.9, z: 0.5 },
    ],
  },
  "hotel-lobby": {
    id: "hotel-lobby",
    title: "Hotel lobby",
    size: 5,
    items: [
      { src: k("furniture-kit", "rug-rectangle"), x: 0, z: 0, scale: 2 },
      { src: k("furniture-kit", "lounge-sofa"), x: 0, z: -0.8, scale: 2 },
      { src: k("furniture-kit", "lounge-chair"), x: -1, z: 0.3, turn: 1, scale: 2 },
      { src: k("furniture-kit", "lounge-chair"), x: 1, z: 0.3, turn: 3, scale: 2 },
      { src: k("furniture-kit", "table-coffee"), x: 0, z: 0.1, scale: 2 },
      { src: k("furniture-kit", "potted-plant"), x: -1.8, z: -1.6, scale: 2 },
      { src: k("furniture-kit", "lamp-round-floor"), x: 1.8, z: -1.6, scale: 2 },
      { src: k("furniture-kit", "desk"), x: 0, z: 1.8, turn: 2, scale: 2 },
    ],
  },
  "retail-store": {
    id: "retail-store",
    title: "Retail store",
    size: 5,
    items: [
      { src: k("mini-market", "shelf-boxes"), x: -1.5, z: -1 },
      { src: k("mini-market", "shelf-bags"), x: -0.5, z: -1 },
      { src: k("mini-market", "display-fruit"), x: 0.8, z: -1 },
      { src: k("mini-market", "freezer"), x: 1.8, z: -1 },
      { src: k("mini-market", "cash-register"), x: 1, z: 1, turn: 2 },
      { src: k("mini-market", "character-employee"), x: 1, z: 1.6, turn: 2 },
      { src: k("mini-market", "shopping-cart"), x: -0.8, z: 0.8, turn: 1 },
      { src: k("mini-market", "display-bread"), x: -1.6, z: 1.2 },
    ],
  },
}
