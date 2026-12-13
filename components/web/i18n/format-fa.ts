// Kit copy of Ritualift src/i18n/format.ts (2026-11-21), made context-free: locale is a parameter, no app message catalog.
// Calendar maths go through Intl only (`-u-ca-persian`); never hand-rolled Jalali arithmetic.

export type UiLocale = 'fa' | 'en'

const DATE_TAG: Record<UiLocale, string> = { fa: 'fa-IR-u-ca-persian-nu-arabext', en: 'en-GB' }
const NUMBER_TAG: Record<UiLocale, string> = { fa: 'fa-IR-u-nu-arabext', en: 'en-GB' }

type DateInput = Date | string | number

/** `YYYY-MM-DD` is a local calendar day: anchor at local noon so no timezone shifts it. */
export function toDate(v: DateInput): Date {
  if (v instanceof Date) return v
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
    const [y, m, d] = v.split('-').map(Number)
    return new Date(y!, m! - 1, d!, 12)
  }
  return new Date(v)
}

const dtfCache = new Map<string, Intl.DateTimeFormat>()
function dtf(locale: UiLocale, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(opts)}`
  let f = dtfCache.get(key)
  if (!f) dtfCache.set(key, (f = new Intl.DateTimeFormat(DATE_TAG[locale], opts)))
  return f
}

export type DateStyle = 'weekdayDay' | 'full' | 'dayMonth' | 'dayMonthYear' | 'monthYear' | 'month'

/**
 * «شنبه ۳۰ آبان», «۳۰ آبان ۱۴۰۵», «آبان ۱۴۰۵». Composed from parts because
 * fa-IR's own full pattern is «۱۴۰۵ آبان ۳۰, شنبه».
 */
export function formatDate(v: DateInput, style: DateStyle, locale: UiLocale): string {
  const fa = locale === 'fa'
  const p = dtf(locale, {
    weekday: style === 'full' || fa ? 'long' : 'short',
    day: 'numeric',
    month: fa || style === 'full' || style === 'monthYear' ? 'long' : 'short',
    year: 'numeric',
  }).formatToParts(toDate(v))
  const get = (t: Intl.DateTimeFormatPartTypes) => p.find((x) => x.type === t)?.value ?? ''
  switch (style) {
    case 'weekdayDay': return `${get('weekday')} ${get('day')} ${get('month')}`
    case 'full': return `${get('weekday')} ${get('day')} ${get('month')} ${get('year')}`
    case 'dayMonth': return `${get('day')} ${get('month')}`
    case 'dayMonthYear': return `${get('day')} ${get('month')} ${get('year')}`
    case 'monthYear': return `${get('month')} ${get('year')}`
    case 'month': return get('month')
  }
}

/** 24-hour «۱۸:۳۰». */
export const formatTime = (v: DateInput, locale: UiLocale): string =>
  dtf(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(toDate(v))

/** Weekday by JS index (0 = Sunday). 2024-01-07 was a Sunday. */
const weekdayAnchor = (jsDay: number) => new Date(2024, 0, 7 + jsDay, 12)
export const weekdayLong = (jsDay: number, locale: UiLocale): string => dtf(locale, { weekday: 'long' }).format(weekdayAnchor(jsDay))
/** fa narrow letters are unique (ش ی د س چ پ ج) — safe for week strips. */
export const weekdayShort = (jsDay: number, locale: UiLocale): string =>
  dtf(locale, { weekday: locale === 'fa' ? 'narrow' : 'short' }).format(weekdayAnchor(jsDay))
/** First day of week as JS index: Saturday for fa, Monday otherwise. */
export const weekStart = (locale: UiLocale): number => (locale === 'fa' ? 6 : 1)

const nfCache = new Map<string, Intl.NumberFormat>()
export function formatNumber(n: number, locale: UiLocale, maxFractionDigits = 1): string {
  const key = `${locale}|${maxFractionDigits}`
  let f = nfCache.get(key)
  if (!f) nfCache.set(key, (f = new Intl.NumberFormat(NUMBER_TAG[locale], { maximumFractionDigits: maxFractionDigits })))
  return f.format(n)
}

/** m:ss or h:mm:ss in locale digits. Render inside an LTR isolate. */
export function formatClock(sec: number, locale: UiLocale): string {
  const s = Math.max(0, Math.round(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  const zero = formatNumber(0, locale, 0)
  const pad = (n: number) => formatNumber(n, locale, 0).padStart(2, zero)
  return h > 0 ? `${formatNumber(h, locale, 0)}:${pad(m)}:${pad(r)}` : `${formatNumber(m, locale, 0)}:${pad(r)}`
}

/** Unicode first-strong isolate for LTR tokens inside RTL plain strings (aria-label, notifications). */
export const isolate = (s: string): string => '⁨' + s + '⁩'
