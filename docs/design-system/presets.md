# Design presets

The same components, very different products. A preset swaps neutrals, the brand group, radius, density,
type pairing and shadow style. It also records which icon family, illustrations and 3D level suit the panel.
Status, semantic and market colours stay fixed across presets (UI policy §10).

| Preset | Character | Mode | Density (`--spacing`, touch) | Type | Radius sm/md/lg | Icons · 3D |
|---|---|---|---|---|---|---|
| `admin-console` | calm neutrals, compact, one accent | light | 0.225 rem · 40 px | Inter | 6/8/12 | Lucide · none |
| `ops-dense` | dark-first, tabular, status colours dominant | dark | 0.2 rem · 32 px | Inter 14 px body | 4/6/8 | Lucide · none |
| `customer-portal` | warm, roomy, people illustrations | light | 0.27 rem · 44 px | DM Sans | 10/16/24 | Phosphor · accent (3dicons clay) |
| `mobile-consumer` | large targets, bottom nav, motion on success | system | 0.27 rem · 48 px | Inter + DM Sans display | 12/20/28 | Hugeicons free · accent (Fluent Emoji) |
| `marketing` | hero 3D scene, generated backgrounds | light | 0.28 rem · 44 px | DM Sans + Boldonse display | 8/14/24 | Lucide · hero |
| `kiosk-pos` | huge targets, high contrast, no hover | light | 0.34 rem · 64 px | Inter 18 px body | 10/14/20 | Lucide · none |
| `price-board` | TV-distance type, RTL-first | dark | 0.3 rem · 48 px | Vazirmatn display, 24 px body | 6/10/16 | Lucide · none |

Screens of every preset in both modes: [`showcase/screens/`](showcase/screens/). The full WCAG contrast report
is in [`showcase/screens/contrast-report.txt`](showcase/screens/contrast-report.txt). The domain → role → preset
mapping is in `domains/<domain>/DESIGN-PRESET.md` (from `domains/design-presets.json`), and
`python3 tools/kb.py design <domain>` prints it.

## Using a preset

**Web**
1. Copy `tokens/dist/xfam.css`, `xfam.tailwind.css` and one `tokens/dist/themes/<preset>.css` into the app.
   Import them after `tailwindcss`.
2. Put `data-preset="<preset>"` on `<html>` (or any subtree). Dark mode stays `.dark` / `data-theme="dark"`.
   Default to the preset's mode.
3. **Density:** the preset sets Tailwind v4's `--spacing`, so every `p-*`, `gap-*`, `h-*` utility scales with
   it. Use `h-[var(--xf-touch-target)]` for primary touch controls.
4. **Display type:** `.font-display` (in `themes/all.css`, or copy the one rule) uses the preset's display face.
5. **Fonts:** self-host the preset's families from `fonts/` with `next/font/local`.

**Flutter**

```dart
MaterialApp(
  theme: buildXfamTheme(brightness: Brightness.light, locale: locale, preset: XfamPresets.customerPortal),
  darkTheme: buildXfamTheme(brightness: Brightness.dark, locale: locale, preset: XfamPresets.customerPortal),
)
```

The preset sets colours, radii, the touch target and the Latin typeface. fa/ar keep Vazirmatn and IBM Plex
Sans Arabic.

## Changing or adding a preset

1. **Edit the preset.** Edit or add `tokens/themes/<id>.json`. It's a partial DTCG tree merged over
   `xfam-tokens.json`, with `$extensions["kit.preset"]` metadata.
2. **Build it.** Run `node tokens/build-themes.mjs`. It fails on any text/background pair below WCAG AA
   (both modes), an unresolved reference, or a font family that isn't in `fonts/`.
3. **Re-screen it.** `cd docs/design-system/showcase && npm run e2e` re-shoots `screens/`.
4. **Product palettes.** Re-palette per product: a project copies the closest preset and changes it in its
   own repo. It never edits the kit's preset (kit rule).
