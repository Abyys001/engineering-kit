import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Icon3D } from "./icon-3d"
import { LottiePlayer } from "./lottie-player"
import { ModelViewer } from "./model-viewer"

describe("ModelViewer", () => {
  it("is a labelled image showing the poster, with no canvas before WebGL is confirmed", () => {
    const { container } = render(<ModelViewer src="/m.glb" poster="/m.avif" alt="Laptop on a desk" />)
    const figure = screen.getByRole("img", { name: "Laptop on a desk" })
    const poster = figure.querySelector("img")
    expect(poster).toHaveAttribute("src", "/m.avif")
    expect(poster).toHaveAttribute("alt", "")
    // jsdom has no WebGL: the gate keeps three.js unloaded and the poster in place.
    expect(container.querySelector("canvas")).toBeNull()
  })
})

describe("Icon3D", () => {
  it("serves AVIF with a WebP fallback at 1x/2x and is decorative by default", () => {
    const { container } = render(<Icon3D name="icons-3d/3dicons/rocket-clay" size={64} assetBase="/kit" />)
    const source = container.querySelector("source")
    expect(source).toHaveAttribute("type", "image/avif")
    expect(source).toHaveAttribute("srcset", "/kit/icons-3d/3dicons/rocket-clay-128.avif 1x, /kit/icons-3d/3dicons/rocket-clay-256.avif 2x")
    const img = container.querySelector("img")
    expect(img).toHaveAttribute("alt", "")
    expect(img).toHaveAttribute("width", "64")
    expect(container.querySelector(".pointer-surface")).not.toBeNull()
  })

  it("drops the pointer surface when tilt is off", () => {
    const { container } = render(<Icon3D name="icons-3d/fluent-emoji/sparkles" tilt={false} alt="New" />)
    expect(container.querySelector(".pointer-surface")).toBeNull()
    expect(screen.getByRole("img", { name: "New" })).toBeInTheDocument()
  })
})

describe("LottiePlayer", () => {
  it("is hidden from assistive tech when decorative", () => {
    const { container } = render(<LottiePlayer />)
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true")
  })

  it("exposes a label when it carries meaning", () => {
    render(<LottiePlayer label="Payment confirmed" />)
    expect(screen.getByRole("img", { name: "Payment confirmed" })).toBeInTheDocument()
  })
})
