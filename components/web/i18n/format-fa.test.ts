import { describe, expect, it } from 'vitest'
import { parseLocaleNumber, toLatinDigits } from './digits'
import { formatClock, formatDate, formatNumber, formatTime, weekdayShort } from './format-fa'

describe('format-fa', () => {
  it('formats Jalali dates in Persian order', () => {
    expect(formatDate('2026-11-21', 'dayMonthYear', 'fa')).toBe('۳۰ آبان ۱۴۰۵')
    expect(formatDate('2026-11-21', 'weekdayDay', 'fa')).toBe('شنبه ۳۰ آبان')
    expect(formatDate('2026-03-21', 'dayMonthYear', 'fa')).toBe('۱ فروردین ۱۴۰۵')
    expect(formatDate('2026-03-20', 'dayMonthYear', 'fa')).toBe('۲۹ اسفند ۱۴۰۴')
  })
  it('formats time, numbers and clocks in Persian digits', () => {
    expect(formatTime(new Date(2026, 10, 21, 18, 5), 'fa')).toBe('۱۸:۰۵')
    expect(formatNumber(82.5, 'fa')).toBe('۸۲٫۵')
    expect(formatClock(65, 'fa')).toBe('۱:۰۵')
  })
  it('has seven distinct narrow weekdays', () => {
    expect(new Set([0, 1, 2, 3, 4, 5, 6].map((d) => weekdayShort(d, 'fa'))).size).toBe(7)
  })
})

describe('digits', () => {
  it('parses any digit system and decimal mark', () => {
    expect(toLatinDigits('۱۲۳٤٥٦')).toBe('123456')
    expect(parseLocaleNumber('۸۲٫۵')).toBe(82.5)
    expect(parseLocaleNumber('۸۲/۵')).toBe(82.5)
    expect(parseLocaleNumber('٨٠')).toBe(80)
    expect(parseLocaleNumber('abc')).toBeUndefined()
  })
})
