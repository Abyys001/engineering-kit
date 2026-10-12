import { cn } from "@/lib/utils"

import { Identifier } from "./identifier"
import { Money } from "./money"

export interface PaymentSummaryField {
  label: string
  value: string
  /** Render in mono, grouped, copyable (IBAN, reference, card number). */
  identifier?: boolean
}

export interface PaymentSummaryProps {
  amount: string | number
  currency: string
  fields: PaymentSummaryField[]
  locale?: string
  className?: string
}

/** Payment instructions summary: amount due + a labelled list of bank/reference details. */
export function PaymentSummary({ amount, currency, fields, locale = "en-US", className }: PaymentSummaryProps) {
  return (
    <div className={cn("flex flex-col gap-4 rounded-lg border border-border bg-surface p-4", className)}>
      <div>
        <p className="text-caption text-fg-subtle">Amount due</p>
        <Money amount={amount} currency={currency} locale={locale} className="text-title-lg text-fg" />
      </div>
      <dl className="flex flex-col gap-2">
        {fields.map((field) => (
          <div key={field.label} className="flex items-center justify-between gap-4 border-t border-border pt-2">
            <dt className="text-caption text-fg-subtle">{field.label}</dt>
            <dd>
              {field.identifier ? <Identifier value={field.value} label={field.label} /> : <span className="text-body text-fg">{field.value}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
