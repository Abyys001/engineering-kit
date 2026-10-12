# Editor — evaluation, not a built component

No canvas editor is built in this folder. The price-board template editor and the website
builder are both genuinely product-specific (element trees, per-tenant themes, publish/preview
flow) — a generic "editor" component would either be too shallow to save real work or would
smuggle in XFAM business logic. This is the evaluation the kit owes instead, so the next person
building either editor doesn't start from zero.

## Requirements shared by both editors
- A canvas of positioned/nested elements (blocks on a website page; widgets on a price board)
- Drag to reposition, resize, reorder, and nest
- A property panel bound to the selected element
- Layers/outline view of the element tree
- Undo/redo across all of the above
- Autosave / publish-vs-draft state (product-specific, out of scope here)

## Candidates evaluated

### dnd-kit (sortable) — `sources/web/dnd-kanban` (MIT, `@dnd-kit/core`, `@dnd-kit/sortable`, revision `3e1dbb0`)
Headless drag-and-drop primitives; the kanban example (`source/src/components/`) shows sortable
lists with cross-column drag. Good fit for **reordering a flat or shallowly-nested list** —
website builder's section order, a price-board's widget stack order. Weak fit for **free-form
2D positioning/resizing** (a price-board widget placed at arbitrary x/y with a size handle) —
dnd-kit has no built-in resize or canvas/viewport concept; you'd hand-roll pointer math for that
part, same as react-grid-layout would need to be bolted onto it for reordering.

### React Flow / `@xyflow/react` — `sources/web/workflowbuilder` (Apache-2.0, revision `052c396`)
Node-and-edge canvas with pan/zoom, built-in drag-to-position, selection, and a viewport/minimap.
`apps/ai-studio` in that source shows a full node-based editor (nodes, edges, a property panel
reading the selected node). Strongest fit for **free-form positioning** (website builder's
absolutely-positioned sections, or a price-board's widget grid) since position + zoom + selection
are already solved. Overkill/wrong metaphor if either editor stays list-like (no connecting edges
between elements) — carries edge-rendering and connection-validation code neither product needs;
strip that layer out or don't reach for the edge APIs.

### react-grid-layout — not in `sources/`, MIT, `react-grid-layout@^2`
Dashboard-style grid with drag + resize handles, cell snapping, responsive breakpoints. Closest
match to a **price-board template editor** specifically (fixed-grid widget layout, not free
pixel positioning) — this is what admin dashboard builders (Grafana, most BI tools) use for
exactly this shape of problem. Wrong fit for the website builder, which needs free-form sections,
not a grid.

## Recommendation
- **Price-board template editor** → react-grid-layout for the canvas (grid-snapped widgets,
  built-in resize handles) + a property panel (plain form, not from this kit) for the selected
  widget's config. Layers view: derive from the grid's item list, no extra library.
- **Website builder** → React Flow's canvas mechanics (pan/zoom/selection) *without* its edge
  system — render sections as un-connected absolutely-positioned nodes, disable connection
  handles. If sections turn out to be strictly vertically stacked (no free x/y), prefer dnd-kit
  sortable instead — much lighter (no edge/connection code to strip) for a simpler need.
- **Both** need undo/redo — see `use-history.ts` below, decoupled from whichever canvas library
  is chosen.
- Promote the actual editor into `components/web/editor/` (or a `features/` package, since it'll
  carry a property-panel schema) once a product commits to one of these, not speculatively.

## `use-history.ts`
Generic undo/redo reducer hook (`useHistory<T>(initialState)` → `{ state, set, undo, redo, canUndo, canRedo }`),
independent of any canvas library — plug it around whichever editor state shape (grid layout JSON,
React Flow's `nodes`/`edges`, a website builder's element tree) a product picks. See
`use-history.test.ts` for the reducer's behavior (branching after undo drops redo history, etc.).

## License notes
`@dnd-kit/*` and `react-grid-layout` are MIT. `@xyflow/react` is MIT for the open-source core used
here (React Flow's paid Pro examples/templates are a separate, unrelated offering — don't pull
those in). `sources/web/workflowbuilder`'s own license is Apache-2.0 (attribution + license text
required if any of its code is copied, not just its dependency choice referenced as it is here).
