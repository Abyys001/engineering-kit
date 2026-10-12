"use client"

import type { Table } from "@tanstack/react-table"
import { SlidersHorizontal } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export interface DataTableToolbarProps<TData> {
  table: Table<TData>
  /** Filter inputs / saved-views control, rendered to the left of the column-visibility menu. */
  filters?: ReactNode
  density?: ReactNode
}

/** Filters slot (caller-supplied) + a column-visibility dropdown driven by the table instance. */
export function DataTableToolbar<TData>({ table, filters, density }: DataTableToolbarProps<TData>) {
  const hideableColumns = table.getAllColumns().filter((column) => column.getCanHide())

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex flex-1 items-center gap-2">{filters}</div>
      <div className="flex items-center gap-2">
        {density}
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
            <SlidersHorizontal className="size-4" />
            Columns
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {hideableColumns.map((column) => (
              <DropdownMenuCheckboxItem
                key={column.id}
                checked={column.getIsVisible()}
                onCheckedChange={(checked) => column.toggleVisibility(!!checked)}
              >
                {typeof column.columnDef.header === "string" ? column.columnDef.header : column.id}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
