# Link-only sources

These are useful sources whose terms forbid redistributing their files as a pack, compilation or competing
library. **The kit never vendors them.** A *project* may use individual files when it follows the rules below.
It records each file (URL, author, licence, date) in its own asset list, never in this kit.

Terms re-read 2026-10-13 unless noted. Quotes are short excerpts; the linked licence is authoritative.

| Source | Good for | How a project may use it | Why the kit can't hold it |
|---|---|---|---|
| [Unsplash](https://unsplash.com/license) | Editorial and lifestyle photography | Download individual photos at build/design time and credit when practical. Don't sell unaltered copies | The licence excludes "compiling images from Unsplash to replicate a similar or competing service". A kit image library is a compilation |
| [Pexels](https://www.pexels.com/license/) | Photos and short video loops | Same as Unsplash. Don't imply endorsement by people or brands shown | "Don't redistribute or sell the photos and videos on other stock photo or wallpaper platforms." A shared library counts as redistribution |
| [Pixabay](https://pixabay.com/service/license-summary/) | Photos, vectors, music | Individual files, used with creative effort applied | Content can't be distributed "on a Standalone basis" (no creative effort applied), and a kit folder is exactly that |
| [unDraw](https://undraw.co/license) | Flat, recolourable product illustrations | ≤ a handful of scenes downloaded by hand into one product (process in `docs/design-system/licensing.md`) | Forbids distributing assets "in packs or otherwise" and automated downloading (read 2026-09-28) |
| [LottieFiles free animations](https://lottiefiles.com/page/license) | Micro-animations: success, loading, empty states | Pick files one at a time, read each file's page, and keep them in the project. Players `lottie-web` / `@lottiefiles/dotlottie-web` are MIT | The Lottie Simple License forbids collecting files "to replicate a similar or competing service". The kit ships only kit-original CSS/SVG motion |
| [Remix Icon](https://github.com/Remix-Design/RemixIcon/blob/master/License) | Line + fill icon pairs | As an npm dependency of one product (`remixicon`). Never as a logo | Remix Icon License v1.0 (Jan 2026) §3.1 bans packaging them as "an independent icon pack, icon library", §3.2 bans building a rival set, and §3.3 bans logo/trademark use. npm still shows Apache-2.0; the repo licence wins |
| [illlustrations.co](https://illlustrations.co/license) (new and premium sets) | Character builders, 3D-ish flat scenes | Bought or free files used inside one end product | Forbids distributing assets "as a standalone pack" and any "UI kit, theme, or template" where the illustrations are the primary value. Only the *legacy* open-source packs are CC0, and those can be vendored per pack once each pack's CC0 statement is confirmed |
| [Sketchfab](https://sketchfab.com) / [Poly Pizza](https://poly.pizza) CC-BY models | Specific real-world 3D props | Per model, with the attribution line shipped in the product's credits | CC-BY requires attribution wherever the model is shown, which a kit can't guarantee. CC0 items there are fine to vendor with their per-model URL in the manifest |
| React Bits (`sources/web/reactbits`) | Animated component ideas | Inspiration only. Re-implement | MIT + Commons Clause forbids redistribution in a kit (existing kit decision) |

## Resolved since the upgrade brief

- **Humaaans** (Pablo Stanley): the official site states **CC0**. The 5 scenes on the site are vendored in
  `assets/illustrations/people/humaaans-scenes/`. The full mix-and-match library is only on Gumroad/Blush, whose
  checkout asks for an email address, so it is left for the owner to download.
- **Open Peeps**: CC0. The 93 ready-made peeps on the site are vendored in `assets/illustrations/people/peeps/`.
- **Open Doodles**: CC0 with direct SVG links. Vendored in `assets/illustrations/people/doodles/`.
