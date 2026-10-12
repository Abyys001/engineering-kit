"use client"

import { getCoreRowModel, getExpandedRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table"

import type { DataTableProps } from "./types"

/**
 * Wraps `useReactTable` with the state wiring `<DataTable>` needs (sorting, pagination,
 * selection, expansion, column visibility) driven by the caller's `DataTableStateAdapter`.
 * Exposed separately so products can build a custom toolbar/layout around the same table instance.
 */
export function useDataTable<TData>({
  columns,
  data,
  rowCount,
  getRowId,
  state,
  rowSelection,
  onRowSelectionChange,
  expanded,
  onExpandedChange,
  getRowCanExpand,
  manual,
}: Pick<
  DataTableProps<TData>,
  | "columns"
  | "data"
  | "rowCount"
  | "getRowId"
  | "state"
  | "rowSelection"
  | "onRowSelectionChange"
  | "expanded"
  | "onExpandedChange"
  | "getRowCanExpand"
  | "manual"
>) {
  return useReactTable({
    data,
    columns,
    getRowId: getRowId ? (row, index) => getRowId(row, index) : undefined,
    state: {
      sorting: state.sorting,
      columnVisibility: state.columnVisibility,
      rowSelection,
      expanded,
      pagination: { pageIndex: state.pageIndex, pageSize: state.pageSize },
    },
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(state.sorting) : updater
      state.onSortingChange(next)
    },
    onColumnVisibilityChange: (updater) => {
      if (!state.onColumnVisibilityChange) return
      const current = state.columnVisibility ?? {}
      const next = typeof updater === "function" ? updater(current) : updater
      state.onColumnVisibilityChange(next)
    },
    onRowSelectionChange: (updater) => {
      if (!onRowSelectionChange) return
      const current = rowSelection ?? {}
      const next = typeof updater === "function" ? updater(current) : updater
      onRowSelectionChange(next)
    },
    onExpandedChange: (updater) => {
      if (!onExpandedChange) return
      const current = expanded ?? {}
      const next = typeof updater === "function" ? updater(current) : updater
      onExpandedChange(next)
    },
    onPaginationChange: (updater) => {
      const current = { pageIndex: state.pageIndex, pageSize: state.pageSize }
      const next = typeof updater === "function" ? updater(current) : updater
      state.onPaginationChange(next.pageIndex, next.pageSize)
    },
    getRowCanExpand: getRowCanExpand ? (row) => getRowCanExpand(row.original) : undefined,
    manualSorting: manual,
    manualPagination: manual,
    rowCount: manual ? rowCount : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: manual ? undefined : getSortedRowModel(),
    getPaginationRowModel: manual ? undefined : getPaginationRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
  })
}
