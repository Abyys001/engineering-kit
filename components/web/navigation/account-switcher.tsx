"use client"

import { Check, ChevronsUpDown } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export interface AccountOption {
  id: string
  name: string
  /** e.g. "Tenant", "Branch — Manchester". */
  description?: string
  icon?: ReactNode
}

export interface AccountSwitcherProps {
  accounts: AccountOption[]
  activeId: string
  onSwitch: (id: string) => void
  label?: string
  className?: string
}

/**
 * Tenant/branch switcher on a dropdown menu. For a searchable list of many tenants, swap the
 * `DropdownMenu*` primitives for `Command`/`CommandDialog` — same `accounts`/`onSwitch` contract.
 * Not covered by shadcn's sidebar blocks: those ship a static team-switcher demo, not this
 * multi-tenant contract. See `sources/web/shadcn-ui/.../blocks/sidebar-07` for the layout it slots into.
 */
export function AccountSwitcher({ accounts, activeId, onSwitch, label = "Switch account", className }: AccountSwitcherProps) {
  const active = accounts.find((a) => a.id === activeId)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" className={cn("w-56 justify-between font-normal", className)} />}>
        <span className="flex min-w-0 items-center gap-2">
          {active?.icon}
          <span className="truncate">{active?.name ?? label}</span>
        </span>
        <ChevronsUpDown className="size-4 shrink-0 text-fg-subtle" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {accounts.map((account) => (
          <DropdownMenuItem key={account.id} onClick={() => onSwitch(account.id)}>
            <span className="flex min-w-0 flex-1 items-center gap-2">
              {account.icon}
              <span className="flex min-w-0 flex-col">
                <span className="truncate">{account.name}</span>
                {account.description && <span className="truncate text-micro text-fg-subtle">{account.description}</span>}
              </span>
            </span>
            {account.id === activeId && <Check className="size-4 shrink-0" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
