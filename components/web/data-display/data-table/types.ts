import type { ReactNode } from "react"

import type { ColumnDef, ExpandedState, RowSelectionState, SortingState, VisibilityState } from "@tanstack/react-table"

export type TableDensity = "compact" | "default" | "comfortable"

export const DENSITY_ROW_HEIGHT: Record<TableDensity, string> = {
  compact: "h-9", // row-compact: 36px
  default: "h-11", // row-default: 44px
  comfortable: "h-14", // row-comfortable: 56px
}

/**
 * Sorting/pagination/filter state a table needs to be controllable from outside (e.g. the URL).
 * Implement this against `nuqs`, React Router search params, or plain `useState` — the table
 * only depends on this shape, never on a specific URL-state library.
 */
export interface DataTableStateAdapter {
  sorting: SortingState
  onSortingChange: (sorting: SortingState) => void
  pageIndex: number
  pageSize: number
  onPaginationChange: (pageIndex: number, pageSize: number) => void
  columnVisibility?: VisibilityState
  onColumnVisibilityChange?: (visibility: VisibilityState) => void
}

export interface DataTableProps<TData> {
  columns: ColumnDef<TData, unknown>[]
  data: TData[]
  /** Total row count across all pages, for server-side pagination. Omit for client-side data. */
  rowCount?: number
  getRowId?: (row: TData, index: number) => string
  state: DataTableStateAdapter
  density?: TableDensity
  rowSelection?: RowSelectionState
  onRowSelectionChange?: (selection: RowSelectionState) => void
  expanded?: ExpandedState
  onExpandedChange?: (expanded: ExpandedState) => void
  getRowCanExpand?: (row: TData) => boolean
  renderSubRow?: (row: TData) => ReactNode
  /** Manual (server-side) sorting/pagination. Defaults to client-side row models. */
  manual?: boolean
  loading?: boolean
  error?: ReactNode
  emptyState?: ReactNode
  toolbar?: ReactNode
  bulkActions?: (selectedIds: string[]) => ReactNode
  className?: string
}
