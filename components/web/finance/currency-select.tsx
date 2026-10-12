"use client"

// Adapted from shadcn-ui Base UI combobox example (MIT) sources/web/shadcn-ui@f4f366a — usage pattern only, no code copied.
import { Button } from "@/components/ui/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox"

import { CurrencyFlag } from "./currency-flag"

export interface CurrencyOption {
  code: string
  name: string
}

export interface CurrencySelectProps {
  currencies: CurrencyOption[]
  value: string | null
  onValueChange: (code: string | null) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  id?: string
}

/** Searchable currency combobox: flag + ISO code + name, filters as you type. */
export function CurrencySelect({
  currencies,
  value,
  onValueChange,
  placeholder = "Select currency",
  disabled,
  className,
  id,
}: CurrencySelectProps) {
  const selected = currencies.find((c) => c.code === value) ?? null

  return (
    <Combobox
      items={currencies}
      value={selected}
      onValueChange={(next: CurrencyOption | null) => onValueChange(next?.code ?? null)}
      itemToStringValue={(currency: CurrencyOption) => `${currency.code} ${currency.name}`}
      disabled={disabled}
    >
      <ComboboxTrigger
        render={<Button id={id} variant="outline" className={className ?? "w-56 justify-between font-normal"} />}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected ? (
            <>
              <CurrencyFlag currency={selected.code} label={selected.name} />
              <ComboboxValue>{() => `${selected.code} — ${selected.name}`}</ComboboxValue>
            </>
          ) : (
            <span className="text-fg-subtle">{placeholder}</span>
          )}
        </span>
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput showTrigger={false} placeholder="Search currency" />
        <ComboboxEmpty>No currency found.</ComboboxEmpty>
        <ComboboxList>
          {(currency: CurrencyOption) => (
            <ComboboxItem key={currency.code} value={currency}>
              <span className="flex items-center gap-2">
                <CurrencyFlag currency={currency.code} label={currency.name} />
                <span className="font-mono text-fg-subtle">{currency.code}</span>
                <span>{currency.name}</span>
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
