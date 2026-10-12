"use client"

import type { Table } from "@tanstack/react-table"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"

import type { DataTableStateAdapter } from "./types"

const PAGE_SIZES = [10, 20, 50, 100]

export interface DataTablePaginationProps<TData> {
  table: Table<TData>
  state: DataTableStateAdapter
}

/** Page controls + page-size select, driven by the same state adapter as the table. */
export function DataTablePagination<TData>({ table, state }: DataTablePaginationProps<TData>) {
  const pageCount = table.getPageCount()

  return (
    <div className="flex items-center justify-between gap-4 text-caption text-fg-muted">
      <div className="flex items-center gap-2">
        <span>Rows per page</span>
        <select
          value={state.pageSize}
          onChange={(event) => state.onPaginationChange(0, Number(event.target.value))}
          className="rounded-sm border border-border bg-surface px-2 py-1 text-fg"
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-3">
        <span>
          Page {state.pageIndex + 1} of {Math.max(pageCount, 1)}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            disabled={!table.getCanPreviousPage()}
            onClick={() => state.onPaginationChange(state.pageIndex - 1, state.pageSize)}
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            disabled={!table.getCanNextPage()}
            onClick={() => state.onPaginationChange(state.pageIndex + 1, state.pageSize)}
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
