import { FloatingObjects } from "./kit/3d/floating-objects"
import { Icon3D } from "./kit/3d/icon-3d"
import { ISO_LAYOUTS } from "./kit/3d/iso-layouts"
import { IsoScene } from "./kit/3d/iso-scene"
import { ModelViewer } from "./kit/3d/model-viewer"
import { ProductTurntable } from "./kit/3d/product-turntable"

const poster = (name: string) => `/3d/renders/posters/${name}-640.webp`

export function Demo3D() {
  return (
    <main className="mx-auto grid max-w-5xl gap-10 p-6">
      <h1 className="text-2xl font-semibold">3D components</h1>
      <section className="grid gap-4 md:grid-cols-2">
        <ModelViewer
          src="/3d/models/photoreal/laptop.glb"
          poster={poster("laptop")}
          alt="A vintage laptop"
          controls
          className="aspect-square rounded-xl bg-slate-100"
        />
        <ProductTurntable
          src="/3d/models/photoreal/plant-potted-b.glb"
          poster={poster("plant-potted-b")}
          alt="A potted plant"
          environment="daylight"
          className="aspect-square rounded-xl bg-slate-100"
        />
      </section>
      <IsoScene
        {...ISO_LAYOUTS["logistics-yard"]}
        poster="/3d/renders/scenes/logistics-yard-1200.webp"
        alt="Delivery trucks in a depot yard"
        drift
        className="aspect-[4/3] rounded-xl bg-sky-50"
      />
      <FloatingObjects
        objects={[
          { src: "3d/models/photoreal/food-croissant.glb", position: [-1.2, 0.2, 0], size: 0.8 },
          { src: "3d/models/photoreal/food-apple.glb", position: [0, -0.2, 0.4], size: 0.6 },
          { src: "3d/models/photoreal/notepads.glb", position: [1.2, 0.3, -0.2], size: 0.9 },
        ]}
        poster={poster("food-croissant")}
        alt="Breakfast items floating"
        className="aspect-[16/7] rounded-xl bg-amber-50"
      />
      <section className="flex flex-wrap items-center gap-6">
        {["rocket-color", "trophy-clay", "wallet-color", "shield-clay"].map((n) => (
          <Icon3D key={n} name={`icons-3d/3dicons/${n}`} size={96} />
        ))}
        <Icon3D name="icons-3d/fluent-emoji/party-popper" size={96} />
      </section>
    </main>
  )
}
