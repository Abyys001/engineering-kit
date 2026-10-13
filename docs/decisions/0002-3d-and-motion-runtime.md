# 0002 — 3D and motion runtime (web + Flutter)

- **Date:** 2026-10-13
- **Status:** accepted
- **Scope:** `components/web/3d/`, `components/flutter/lib/src/visual/`, `assets/3d/renders/`

## Web

**Decision:** three.js 0.186.1 + @react-three/fiber 9.8.1, without @react-three/drei. Orbit controls, HDR/EXR
loading, GLTF + meshopt decoding and skinned cloning come straight from `three/examples/jsm`. Lottie uses
`lottie-web` 5.13.0's light (SVG-only) build. All MIT.

- **No drei.** Drei is MIT and convenient, but the kit needs about five of its helpers (`OrbitControls`,
  `Environment`, `useGLTF`, `Clone`, `Bounds`). Each is 10–40 lines on top of three's own examples. Leaving
  drei out removes a large, fast-moving dependency and its transitive packages (troika, camera-controls,
  …).
- **Bundle:** the three + R3F chunk is ~275 kB gzipped. R3F imports all of three, so it doesn't tree-shake.
  That is above the brief's ~200 kB flag. It is accepted because it **never ships in the initial bundle**.
  Every 3D component reaches it only through `React.lazy`, mounted by an IntersectionObserver gate, and never
  under reduced motion or without WebGL.
- **Pinning:** R3F 9.8 pins React to `>=19 <19.4`. The showcase pins React 19.3.0.
- **Poster parity:** posters are rendered from the same `PRODUCT_VIEW` / `isoCamera` + `IsoFit` /
  `ISO_LIGHT` constants the live canvases use, so the cross-fade doesn't jump.
- **Typing fix:** R3F extends JSX with three's elements, which collapses `ElementType` props to `never`.
  The motion primitives now take a closed `MotionTag` union (HTML tags only).
- **Known noise:** R3F's internals log a `THREE.Clock` deprecation warning on three 0.186. It's harmless
  and goes away with the next R3F release.

## Flutter

**Decision:** ship pre-rendered images, not a 3D runtime. `Icon3D`, `HeroArtwork` and `AnimatedIllustration`
(frame sequences from `assets/3d/renders/sequences`) need no new dependency. `kit_ui` stays at intl,
flutter_svg and lucide.

| Option | Licence | Verdict |
|---|---|---|
| Pre-rendered PNG/WebP + frame sequences | kit | **Chosen.** Smoothest on low-end Android; no GPU/driver variance; ~6–8 kB per 256 px frame |
| `rive` runtime | MIT | Good for *interactive* state-machine animation, but needs designer-authored `.riv` files the kit doesn't have. Add per project when a `.riv` exists |
| `lottie` | MIT | Fine for kit-original Lottie JSON; none exists yet. A project may add it next to `LottiePlayer`'s web counterpart |
| glTF viewers (`model_viewer_plus`, `flutter_scene`) | BSD / Apache | WebView-based or preview-stage engines: heavy and inconsistent on low-end devices. Rejected for the kit |

## Verification

- **Showcase harness** (`docs/design-system/showcase`, the whole of `components/web` reached through
  `src/kit`): `tsc` strict (with `noUncheckedIndexedAccess`) gives 0 errors, Vitest 88/88, `vite build` passes,
  and Playwright 3/3. The Playwright tests cover WebGL mount on scroll, no canvas under reduced motion, and a
  3D-icon visual snapshot.
- **Flutter:** `flutter analyze` reports 0 issues and `flutter test` passes 34/34.
- **Environment note:** with this machine's HTTP proxy, `flutter test` needs `no_proxy` to list
  `127.0.0.1` explicitly, because Dart ignores the `127.0.0.0/8` range.

## Kit fixes found by the stricter harness

- **`RateCard`** accepted `change` but never showed it. It now shows a signed up/down change.
- **`useInView`** didn't guard the IntersectionObserver entry against `undefined`, which
  `noUncheckedIndexedAccess` flags. It's guarded now.
