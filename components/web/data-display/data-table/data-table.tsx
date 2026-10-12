"use client"

import { Fragment } from "react"

import { flexRender } from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"

import { BulkActionBar } from "./bulk-action-bar"
import { DataTablePagination } from "./pagination"
import { DENSITY_ROW_HEIGHT, type DataTableProps } from "./types"
import { useDataTable } from "./use-data-table"

/**
 * TanStack Table v9 data table: sorting, column visibility, pagination, row selection with a
 * bulk action bar, expandable rows, density, sticky header, and empty/loading/error slots.
 * Selection needs a `select` column in `columns` (checkbox header/cell) — this component only
 * wires the row-selection *state*, so products can opt out of selection entirely.
 */
export function DataTable<TData>(props: DataTableProps<TData>) {
  const { density = "default", loading, error, emptyState, toolbar, bulkActions, renderSubRow, className } = props
  const table = useDataTable(props)
  const rows = table.getRowModel().rows
  const selectedIds = Object.keys(props.rowSelection ?? {})

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {toolbar}
      {bulkActions && selectedIds.length > 0 && <BulkActionBar count={selectedIds.length}>{bulkActions(selectedIds)}</BulkActionBar>}

      <div className="overflow-auto rounded-md border border-border">
        <table className="w-full border-collapse text-body">
          <thead className="sticky top-0 z-10 bg-surface">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border">
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort()
                  const sorted = header.column.getIsSorted()
                  return (
                    <th
                      key={header.id}
                      colSpan={header.colSpan}
                      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : canSort ? "none" : undefined}
                      className="whitespace-nowrap px-3 py-2 text-start text-caption font-medium text-fg-subtle"
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-fg"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === "asc" && <ArrowUp className="size-3.5" aria-hidden="true" />}
                          {sorted === "desc" && <ArrowDown className="size-3.5" aria-hidden="true" />}
                          {!sorted && <ChevronsUpDown className="size-3.5 opacity-40" aria-hidden="true" />}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className={cn(DENSITY_ROW_HEIGHT[density], "border-b border-border")}>
                  <td colSpan={table.getAllColumns().length} className="px-3">
                    <div className="h-3 w-full animate-pulse rounded-sm bg-surface-sunken" />
                  </td>
                </tr>
              ))}

            {!loading && error && (
              <tr>
                <td colSpan={table.getAllColumns().length} className="px-3 py-8 text-center text-body text-danger">
                  {error}
                </td>
              </tr>
            )}

            {!loading && !error && rows.length === 0 && (
              <tr>
                <td colSpan={table.getAllColumns().length} className="px-3 py-8 text-center text-body text-fg-subtle">
                  {emptyState ?? "No results."}
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              rows.map((row) => (
                <Fragment key={row.id}>
                  <tr
                    data-selected={row.getIsSelected() || undefined}
                    className={cn(DENSITY_ROW_HEIGHT[density], "border-b border-border data-[selected]:bg-brand-subtle")}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-3 text-fg">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                  {row.getIsExpanded() && renderSubRow && (
                    <tr className="border-b border-border bg-surface-sunken">
                      <td colSpan={row.getVisibleCells().length} className="px-3 py-2">
                        {renderSubRow(row.original)}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
          </tbody>
        </table>
      </div>

      <DataTablePagination table={table} state={props.state} />
    </div>
  )
}
