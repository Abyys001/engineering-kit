# Chart components (web)

| File | What it does |
|---|---|
| `rate-sparkline.tsx` | `<RateSparkline data summary>`: tiny axis-less trend line (rate board rows, KPI cards), market-up/down colouring, `role="img"` + required `summary` for screen readers |

## Full charts: use `@/components/ui/chart`, don't rebuild it here

For anything with axes, tooltips, legends, or multiple series (rate history detail view, staff
dashboard analytics), use shadcn's `chart.tsx` (Recharts wrapper, `sources/web/shadcn-ui/.../ui/chart.tsx`)
plus `blocks/dashboard-01/components/chart-area-interactive.tsx` as the composition reference. It
already covers:
- `ChartContainer` + `ChartConfig` for consistent colour/label mapping (wire to `xfam-tokens.json`'s
  `--color-market-up`/`--color-market-down`/`--color-brand` custom properties, not hardcoded hex)
- `ChartTooltip` / `ChartTooltipContent` with a locale-aware value formatter (pass `formatMoney` from `finance/money.tsx`)
- `ChartLegend`

For heavier analytics widgets (comparison bars, category bars, donut, tracker), `dashboards/tremor`
(React 18 + Recharts 2 — port to React 19/Recharts 3 before use) is the curated alternative source;
promote a specific Tremor component into `charts/` only when a screen actually needs it, not
speculatively.

## Dependencies
- `recharts@^3` (MIT) — `Line`, `LineChart`, `ResponsiveContainer`

## RTL notes
Sparklines have no axis labels, so there's nothing to mirror. For full charts via `ui/chart`,
Recharts doesn't auto-flip for RTL — mirror the X axis (`reversed` prop) and legend order manually per product.

## a11y notes
`RateSparkline` requires a `summary` prop (not optional) and renders with `role="img"` — a line
chart with no axis has no other way to convey the trend to screen readers or keyboard users.

## Example
```tsx
<RateSparkline
  data={history.map((h) => ({ timestamp: h.at, value: h.rate }))}
  summary={`${pair} ${trendUp ? "up" : "down"} ${changePct}% over 24h`}
/>
```

## Source attribution
`rate-sparkline.tsx` is kit-original, built directly on `recharts` (not adapted from a source
component). The chart usage guidance above documents `sources/web/shadcn-ui`'s `ui/chart.tsx`
(MIT) rather than duplicating it.
