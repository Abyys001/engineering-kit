/**
 * Digit normalisation. Users type Persian (۰-۹), Arabic-Indic (٠-٩) or Latin
 * digits interchangeably — the keyboard decides, not the user — so every
 * numeric input goes through `parseLocaleNumber` before it reaches the domain.
 */

const PERSIAN = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC = '٠١٢٣٤٥٦٧٨٩'

/** Persian/Arabic-Indic digits → ASCII; Persian decimal/thousands separators → `.` / removed. */
export function toLatinDigits(input: string): string {
  let out = ''
  for (const ch of input) {
    const p = PERSIAN.indexOf(ch)
    if (p >= 0) { out += String(p); continue }
    const a = ARABIC.indexOf(ch)
    if (a >= 0) { out += String(a); continue }
    out += ch
  }
  return out
}

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => PERSIAN[Number(d)]!)
}

/**
 * Parses a user-typed number in any digit system. Accepts `٫` (Persian decimal
 * separator), `/` (common Persian keyboard substitute for it) and `,` as the
 * decimal mark; strips `٬` thousands separators and whitespace.
 * Returns `undefined` for empty or non-numeric input — never `NaN`.
 */
export function parseLocaleNumber(input: string): number | undefined {
  const s = toLatinDigits(input)
    .replace(/[\s٬‌‎‏]/g, '')
    .replace(/[٫/,]/g, '.')
    .replace(/−/g, '-')
  if (s === '' || s === '.' || s === '-') return undefined
  if (!/^-?\d*\.?\d*$/.test(s)) return undefined
  const n = Number(s)
  return Number.isFinite(n) ? n : undefined
}
