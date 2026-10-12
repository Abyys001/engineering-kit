"use client"

import { toAsciiDigits } from "@/components/finance/amount-input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

export interface OtpFieldProps {
  value: string
  onChange: (value: string) => void
  length?: number
  disabled?: boolean
  autoFocus?: boolean
  id?: string
  "aria-label"?: string
}

/**
 * Wraps shadcn's `input-otp` with `dir="ltr"` forcing (so RTL layouts don't reverse digit order)
 * and normalizes pasted Persian/Arabic-Indic digits to ASCII before they reach `onChange`.
 */
export function OtpField({ value, onChange, length = 6, disabled, autoFocus, id, ...aria }: OtpFieldProps) {
  return (
    <div dir="ltr">
      <InputOTP
        id={id}
        maxLength={length}
        value={value}
        onChange={(next) => onChange(toAsciiDigits(next).replace(/\D/g, ""))}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label={aria["aria-label"] ?? "One-time passcode"}
        inputMode="numeric"
      >
        <InputOTPGroup>
          {Array.from({ length }).map((_, index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  )
}
