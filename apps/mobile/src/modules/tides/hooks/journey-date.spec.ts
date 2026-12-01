import { describe, expect, it } from 'vitest'
import { dictionaries, translate, type TranslationKey } from '@tides/translations'
import type { TranslateFn } from '../../language'
import {
  formatCapturedDateLabel,
  formatDayLabel,
  formatDayRange,
  formatPageDateLabel,
  formatWeekRangeCompact,
} from './journey-date'

const LABELS: Record<string, string> = {
  'journey.date.weekday.short.0': 'dom',
  'journey.date.weekday.short.1': 'lun',
  'journey.date.weekday.short.2': 'mar',
  'journey.date.weekday.short.3': 'mié',
  'journey.date.weekday.short.4': 'jue',
  'journey.date.weekday.short.5': 'vie',
  'journey.date.weekday.short.6': 'sáb',
  'you.birth.date.month.short.jun': 'jun',
  'you.birth.date.month.short.jan': 'ene',
  'journey.date.today-suffix': 'Hoy',
  'journey.date.yesterday-suffix': 'Ayer',
}

const t: TranslateFn = (id: TranslationKey) => LABELS[id] ?? id

describe('[formatCapturedDateLabel]', () => {
  it('Given a weekday/day/month date, should join localized weekday, day and month with no separator dot', () => {
    const date = new Date(2026, 5, 12)
    expect(formatCapturedDateLabel(date, t, false)).toBe('vie 12 jun')
  })

  it('Given a single-digit day, should not pad the day', () => {
    const date = new Date(2026, 0, 4)
    expect(formatCapturedDateLabel(date, t, false)).toBe('dom 4 ene')
  })

  it('Given withYear true, should append the four-digit year', () => {
    const date = new Date(2024, 5, 12)
    expect(formatCapturedDateLabel(date, t, true)).toBe('mié 12 jun 2024')
  })
})

describe('[formatDayLabel]', () => {
  it('Given today, should lead with the relative word and drop the month', () => {
    expect(formatDayLabel(new Date(2026, 9, 15), t, { relative: 'today' })).toBe('Hoy · jue 15')
  })

  it('Given yesterday with a time, should lead with the relative word and end on the hour', () => {
    expect(
      formatDayLabel(new Date(2026, 9, 14, 21, 40), t, { relative: 'yesterday', withTime: true }),
    ).toBe('Ayer · mié 14 · 21:40')
  })
})

describe('[formatPageDateLabel]', () => {
  it('Given the composer, should name the weekday, then the day and month together', () => {
    expect(formatPageDateLabel(new Date(2026, 5, 12, 21, 40), t, false)).toBe('vie 12 jun')
  })

  it('Given the day page, should add the hour the entry was written, on a 24-hour clock', () => {
    expect(formatPageDateLabel(new Date(2026, 0, 4, 9, 5), t, true)).toBe('dom 4 ene · 09:05')
  })
})

const translator =
  (locale: keyof typeof dictionaries): TranslateFn =>
  (id, replace) =>
    translate({ id, ...(replace !== undefined ? { replace } : {}) }, locale)

describe('[formatWeekRangeCompact]', () => {
  it('Given a week inside one month, should name the month once', () => {
    const label = formatWeekRangeCompact(
      new Date(2026, 6, 13),
      new Date(2026, 6, 19),
      translator('es'),
    )
    expect(label).toBe('13–19 Jul')
  })

  it('Given a week across two months, should name both months', () => {
    const label = formatWeekRangeCompact(
      new Date(2026, 6, 28),
      new Date(2026, 7, 3),
      translator('es'),
    )
    expect(label).toBe('28 Jul–3 Ago')
  })

  it('Given a week across two years, should close with the ending year', () => {
    const label = formatWeekRangeCompact(
      new Date(2026, 11, 28),
      new Date(2027, 0, 3),
      translator('es'),
    )
    expect(label).toBe('28 Dic–3 Ene 2027')
  })

  it.each(['es', 'pt-br', 'en'] as const)('Given a week in %s, should join the days with an en dash and no leading zero', (locale) => {
    const label = formatDayRange(new Date(2026, 9, 5), new Date(2026, 9, 11), translator(locale))

    expect(label).toMatch(/^5–11 \S+$/)
  })
})
