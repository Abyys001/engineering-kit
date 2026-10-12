# Data display components (web)

| File | What it does |
|---|---|
| `kpi-card.tsx` | `<KpiCard label value delta? comparisonLabel?>`: one figure + trend delta against a named comparison period. Compose deliberately — no identical-card grids by default (policy §11/§25). |
| `description-list.tsx` | `<DescriptionList items columns>`: label/value pairs for a request/record detail view, 1 or 2 columns |
| `data-table/` | TanStack Table v9 data table module — see below |

## `data-table/`

| File | What it does |
|---|---|
| `types.ts` | `DataTableProps`, `DataTableStateAdapter` (the URL/state-library-agnostic interface the table depends on), `TableDensity` |
| `use-data-table.ts` | `useDataTable()`: wraps `useReactTable` with sorting/pagination/selection/expansion wiring against `DataTableStateAdapter` |
| `data-table.tsx` | `<DataTable>`: sticky header, sortable headers, density (`row-compact 36 / row-default 44 / row-comfortable 56`), expandable sub-rows via `renderSubRow`, loading (skeleton rows) / error / empty slots |
| `toolbar.tsx` | `<DataTableToolbar>`: caller-supplied `filters` slot + a column-visibility dropdown driven by the table instance |
| `pagination.tsx` | `<DataTablePagination>`: prev/next + page-size select, driven by the same state adapter |
| `bulk-action-bar.tsx` | `<BulkActionBar count>`: appears above the table when rows are selected; pass action buttons as children |

### Design decisions
- **Selection is opt-in via columns, not auto-injected.** Add a `select` column (checkbox header/cell) to your `columns` array — the table only wires the `rowSelection` *state*. This keeps the column list explicit and typed, matching TanStack's own pattern (see `tablecn`'s `product-tables/columns.tsx`).
- **URL state is an adapter interface, not a hard `nuqs` dependency.** `DataTableStateAdapter` is the contract; implement it with `nuqs`, React Router search params, or `useState` — pick per product. A `nuqs` adapter is one small hook (`useQueryState` × 3) left to the consuming app since nuqs needs its Next.js/React Router provider wired at the app root.
- **Manual mode** (`manual` prop) switches off client-side sorting/pagination row models for server-driven tables; pass `rowCount` for the page-count math.

## Dependencies
- `@tanstack/react-table@^8.21` (MIT) — table core. **Deviation from `sources/CURATION.md`'s decision #5** ("Tables: TanStack Table v9"): the published `9.2.4` is a ground-up rearchitecture (feature/`createTable` composition, `TableFeatures` generics) — its only v8-compatible surface (`useReactTable`, `getCoreRowModel`, `ColumnDef`, …) lives behind `@tanstack/react-table/legacy` and every export there is marked `@deprecated`. Building a new kit component on a deprecated shim is the wrong call; v8.21 is what `tablecn`, Kiranism, and virtually every current example in `sources/` actually run. Re-evaluate once v9's non-legacy API stabilizes and shadcn's own registry ships against it — flagged for `sources/CURATION.md` decision #5 to be updated.
- `lucide-react` (ISC) — sort/pagination/column icons
- `@/components/ui/{button,dropdown-menu}` — shadcn Base UI primitives

## RTL notes
Header/cell alignment uses `text-start`; the sort icon sits after the label so it flips with
`dir`. Density row heights and borders are direction-agnostic.

## a11y notes
- Sortable headers are real `<button>`s and set `aria-sort` on the parent `<th>`.
- `BulkActionBar` uses `role="toolbar"` with an `aria-label`.
- Loading state renders skeleton rows (not just a spinner) so row count/structure stays legible; pair `loading` with `aria-busy` on a wrapping region if the product needs an announcement.

## Example
```tsx
const [sorting, setSorting] = useState<SortingState>([])
const [pageIndex, setPageIndex] = useState(0)
const [pageSize, setPageSize] = useState(20)

<DataTable
  columns={columns}
  data={requests}
  state={{ sorting, onSortingChange: setSorting, pageIndex, pageSize, onPaginationChange: (i, s) => { setPageIndex(i); setPageSize(s) } }}
  rowSelection={rowSelection}
  onRowSelectionChange={setRowSelection}
  toolbar={<DataTableToolbar table={table} filters={<StatusFilter />} />}
  bulkActions={(ids) => <Button onClick={() => bulkApprove(ids)}>Approve {ids.length}</Button>}
  emptyState={<EmptyState title="No requests yet" />}
/>
```

## Source attribution
Architecture (state-adapter split, columns/toolbar/pagination separation) follows the pattern in
`sources/web/tablecn` (MIT, `sources/web/tablecn@b6e365f`) and Kiranism's `product-tables` (see
`sources/CURATION.md`) — no source code copied; ported to the state-adapter interface above and
TanStack Table v9's API. `kpi-card.tsx` and `description-list.tsx` are kit-original.
