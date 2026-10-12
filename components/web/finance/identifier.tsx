"use client"

import { Check, Copy } from "lucide-react"
import { useState } from "react"

import { cn } from "@/lib/utils"

/** Splits an identifier into fixed-width groups for readability (IBAN/Sheba: 4, card: 4). */
export function groupIdentifier(value: string, groupSize = 4): string {
  const clean = value.replace(/\s+/g, "")
  return clean.replace(new RegExp(`(.{${groupSize}})`, "g"), "$1 ").trim()
}

/**
 * Masks all but the last `visible` characters. The masked prefix is grouped left-to-right like
 * `groupIdentifier`; the visible suffix is always kept as one intact trailing block (never split
 * across a group boundary), matching conventional card/IBAN masking (e.g. "•••• •••• •••• 4242").
 */
export function maskIdentifier(value: string, visible = 4, groupSize = 4): string {
  const clean = value.replace(/\s+/g, "")
  if (clean.length <= visible) return clean
  const maskedPart = "•".repeat(clean.length - visible)
  const visiblePart = clean.slice(-visible)
  const groupedMasked = maskedPart.length > 0 ? groupIdentifier(maskedPart, groupSize) : ""
  return [groupedMasked, visiblePart].filter(Boolean).join(" ")
}

export interface IdentifierProps {
  value: string
  /** "iban" | "sheba" and "card" group in 4s by default; pass a custom size for other formats. */
  groupSize?: number
  masked?: boolean
  /** Characters left visible at the end when masked. */
  visibleChars?: number
  copyable?: boolean
  label?: string
  className?: string
}

/** Displays an IBAN/Sheba/card/reference number in mono, grouped, with optional masking and copy. */
export function Identifier({
  value,
  groupSize = 4,
  masked = false,
  visibleChars = 4,
  copyable = true,
  label,
  className,
}: IdentifierProps) {
  const [copied, setCopied] = useState(false)
  const display = masked ? maskIdentifier(value, visibleChars) : groupIdentifier(value, groupSize)

  async function handleCopy() {
    await navigator.clipboard.writeText(value.replace(/\s+/g, ""))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span dir="ltr" aria-label={label} className="font-mono tabular-nums text-body tracking-wide text-fg">
        {display}
      </span>
      {copyable && (
        <button
          type="button"
          onClick={handleCopy}
          className="text-fg-subtle transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          aria-label={copied ? "Copied" : `Copy ${label ?? "identifier"}`}
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        </button>
      )}
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </span>
  )
}
