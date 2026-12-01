import { describe, expect, it } from 'vitest'
import { deriveWidgetSyncKey, widgetSyncKeysMatch, type WidgetSyncKey } from './derive-widget-sync-key'
import { WIDGET_PAYLOAD_VERSION, type WidgetDay, type WidgetPayload } from './payload.types'

const emptyDay = (dayKey: string): WidgetDay => ({
  dayKey,
  skyNoteText: null,
  anticipationText: null,
  phaseName: null,
  moonSignName: null,
  illumination: null,
  waxing: null,
})

const buildPayload = (overrides: Partial<WidgetPayload> = {}): WidgetPayload => ({
  version: WIDGET_PAYLOAD_VERSION,
  locale: 'en',
  timeZone: 'UTC',
  days: [emptyDay('2026-08-07'), emptyDay('2026-08-08')],
  today: null,
  ...overrides,
})

const KEY: WidgetSyncKey = {
  dayKey: '2026-08-07',
  locale: 'en',
  timeZone: 'UTC',
  todayDayKey: null,
  todayMoodIdx: null,
  todayMoodSlot: null,
  todayIntensity: null,
  southern: null,
}

describe('[deriveWidgetSyncKey]', () => {
  it('Given a null payload, should return null', () => {
    expect(deriveWidgetSyncKey(null)).toBeNull()
  })

  it('Given a payload with a first day, should read dayKey from days[0], not from today', () => {
    const payload = buildPayload({ today: { dayKey: '2026-08-09', moodIdx: 3 } })
    expect(deriveWidgetSyncKey(payload)?.dayKey).toBe('2026-08-07')
  })

  it('Given a payload with today held, should carry todayDayKey and todayMoodIdx', () => {
    const payload = buildPayload({
      today: { dayKey: '2026-08-07', moodIdx: 2, moodSlot: 2, intensity: 4 },
    })
    expect(deriveWidgetSyncKey(payload)).toEqual({
      dayKey: '2026-08-07',
      locale: 'en',
      timeZone: 'UTC',
      todayDayKey: '2026-08-07',
      todayMoodIdx: 2,
      todayMoodSlot: 2,
      todayIntensity: 4,
      southern: null,
    })
  })

  it('Given a payload written from a southern latitude, should carry southern into the key', () => {
    const payload = buildPayload({ southern: true })
    expect(deriveWidgetSyncKey(payload)?.southern).toBe(true)
  })

  it('Given a payload written before moodSlot and intensity existed, should read both as null so the next sync rewrites it rather than leaving the widget wordless forever', () => {
    const payload = buildPayload({ today: { dayKey: '2026-08-07', moodIdx: 2 } })
    const key = deriveWidgetSyncKey(payload)
    expect(key?.todayMoodSlot).toBeNull()
    expect(key?.todayIntensity).toBeNull()
  })

  it('Given today is null, should carry null todayDayKey and todayMoodIdx rather than throwing', () => {
    const payload = buildPayload({ today: null })
    expect(deriveWidgetSyncKey(payload)).toEqual(KEY)
  })
})

describe('[widgetSyncKeysMatch]', () => {
  it('Given a null stored key, should never match', () => {
    expect(widgetSyncKeysMatch(KEY, null)).toBe(false)
  })

  it('Given every field identical, should match', () => {
    expect(widgetSyncKeysMatch(KEY, { ...KEY })).toBe(true)
  })

  it('Given only dayKey differs, should not match', () => {
    expect(widgetSyncKeysMatch(KEY, { ...KEY, dayKey: '2026-08-08' })).toBe(false)
  })

  it('Given only locale differs, should not match', () => {
    expect(widgetSyncKeysMatch(KEY, { ...KEY, locale: 'es' })).toBe(false)
  })

  it('Given only timeZone differs, should not match', () => {
    expect(widgetSyncKeysMatch(KEY, { ...KEY, timeZone: 'Europe/Madrid' })).toBe(false)
  })

  it('Given only todayDayKey differs, should not match', () => {
    const withToday: WidgetSyncKey = { ...KEY, todayDayKey: '2026-08-07', todayMoodIdx: 2 }
    expect(widgetSyncKeysMatch(withToday, { ...withToday, todayDayKey: '2026-08-06' })).toBe(false)
  })

  it('Given only todayMoodIdx differs, should not match — this is the check that lets a mood edit reach the widget', () => {
    const withToday: WidgetSyncKey = { ...KEY, todayDayKey: '2026-08-07', todayMoodIdx: 2 }
    expect(widgetSyncKeysMatch(withToday, { ...withToday, todayMoodIdx: 3 })).toBe(false)
  })

  it('Given todayMoodIdx goes from a number back to null (an entry clearing), should not match', () => {
    const held: WidgetSyncKey = { ...KEY, todayDayKey: '2026-08-07', todayMoodIdx: 2 }
    expect(widgetSyncKeysMatch(KEY, held)).toBe(false)
  })

  it('Given only todayIntensity differs, should not match — an intensity edit changes the orb, so it has to reach the widget', () => {
    const held: WidgetSyncKey = {
      ...KEY,
      todayDayKey: '2026-08-07',
      todayMoodIdx: 2,
      todayIntensity: 2,
    }
    expect(widgetSyncKeysMatch(held, { ...held, todayIntensity: 5 })).toBe(false)
  })

  it('Given only southern differs, should not match — a location change has to re-sync the lit limb', () => {
    expect(widgetSyncKeysMatch({ ...KEY, southern: true }, { ...KEY, southern: false })).toBe(
      false,
    )
  })

  it('Given a stored key from before southern existed, should not match a candidate that has one — this is what heals a stale limb on the next foreground', () => {
    expect(widgetSyncKeysMatch({ ...KEY, southern: true }, KEY)).toBe(false)
  })

  it('Given a stored key from before moodSlot existed, should not match a candidate that has one — this is what heals a wordless payload on the next foreground', () => {
    const held: WidgetSyncKey = {
      ...KEY,
      todayDayKey: '2026-08-07',
      todayMoodIdx: 2,
      todayMoodSlot: 2,
    }
    expect(widgetSyncKeysMatch(held, { ...held, todayMoodSlot: null })).toBe(false)
  })
})
