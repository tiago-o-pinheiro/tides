import { describe, expect, it } from 'vitest'
import { formatReminderHour } from './format-reminder-hour'

const normalised = (text: string) => text.replace(/\s/g, ' ')

describe('[formatReminderHour]', () => {
  it('Given English, should read on the 12-hour clock', () => {
    expect(normalised(formatReminderHour(21, 'en'))).toBe('9:00 PM')
    expect(normalised(formatReminderHour(0, 'en'))).toBe('12:00 AM')
  })

  it('Given Spanish, should read on the 24-hour clock', () => {
    expect(normalised(formatReminderHour(21, 'es'))).toBe('21:00')
  })

  it('Given Brazilian Portuguese, should read on the 24-hour clock', () => {
    expect(normalised(formatReminderHour(7, 'pt-br'))).toBe('7:00')
  })

  it('Given every hour of the ring, should render a non-empty reading for each locale', () => {
    for (const locale of ['en', 'es', 'pt-br'] as const) {
      for (let hour = 0; hour < 24; hour += 1) expect(formatReminderHour(hour, locale).length).toBeGreaterThan(0)
    }
  })
})
