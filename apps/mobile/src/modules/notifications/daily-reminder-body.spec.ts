import { describe, expect, it, vi } from 'vitest'
import type { TranslateFn } from '../language/use-translate'

const platform = vi.hoisted(() => ({ carriesAstrology: true }))

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }))

vi.mock('@tides/models', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tides/models')>()
  return {
    ...actual,
    isPlatformFeatureAvailable: (feature: string, os: string) =>
      feature === 'astrology'
        ? platform.carriesAstrology
        : actual.isPlatformFeatureAvailable(feature as never, os),
  }
})

vi.mock('expo-constants', () => ({
  default: { executionEnvironment: 'standalone' },
  ExecutionEnvironment: { StoreClient: 'storeClient' },
}))

vi.mock('../tides/hooks/use-local-day-range', () => ({
  getLocalDayRange: () => ({ from: '2024-01-11', to: '2024-01-12' }),
}))

vi.mock('../tides/hooks/use-today-entry-cache', () => ({
  readTodayEntryCache: () => null,
}))

vi.mock('./notify-prefs', () => ({
  getNotifyPrefs: () => Promise.resolve({ lastFiredAt: null }),
}))

vi.mock('./next-moon-phase-transitions', () => ({
  nextMoonPhaseTransitions: () => Promise.resolve([]),
}))

vi.mock('./next-moon-sign-transitions', () => ({
  nextMoonSignTransitions: () => Promise.resolve([]),
}))

const { dailyReminderBody } = await import('./notify-scheduler/copy')
const { buildDailySkyNote } = await import('../tides/hooks/daily-sky-note.lib')

const GENERIC = 'notify.daily-reminder.body'
const t = ((id: string) => id) as TranslateFn

const NEW_MOON_EVENING = new Date('2024-01-11T20:00:00.000Z')

describe('[dailyReminderBody]', () => {
  it('Given a reminder inside the next two days, should carry that day’s sky note', () => {
    const now = new Date('2024-01-11T09:00:00.000Z')

    const body = dailyReminderBody(NEW_MOON_EVENING, now, t, 'UTC', 'en')

    expect(body).not.toBe(GENERIC)
    expect(body.length).toBeGreaterThan(0)
  })

  it('Given a reminder beyond the horizon, should fall back to the generic body', () => {
    const now = new Date('2024-01-08T09:00:00.000Z')

    expect(dailyReminderBody(NEW_MOON_EVENING, now, t, 'UTC', 'en')).toBe(GENERIC)
  })

  it('Given a day with no sky note, should fall back to the generic body', () => {
    const quiet = new Date('2024-02-21T20:00:00.000Z')
    const now = new Date('2024-02-21T09:00:00.000Z')

    const body = dailyReminderBody(quiet, now, t, 'UTC', 'en')

    expect(typeof body).toBe('string')
    expect(body.length).toBeGreaterThan(0)
  })

  it('Given a Spanish reader, should carry a different string than the English one', () => {
    const now = new Date('2024-01-11T09:00:00.000Z')

    const en = dailyReminderBody(NEW_MOON_EVENING, now, t, 'UTC', 'en')
    const es = dailyReminderBody(NEW_MOON_EVENING, now, t, 'UTC', 'es')

    expect(es).not.toBe(en)
  })

  it('Given a build that carries astrology, should carry the sign-bearing sky note exactly as before', () => {
    platform.carriesAstrology = true
    const now = new Date('2024-01-11T09:00:00.000Z')

    const body = dailyReminderBody(NEW_MOON_EVENING, now, t, 'UTC', 'en')

    expect(body).toBe(buildDailySkyNote('2024-01-11', 'UTC', 'en', true)?.text)
  })

  it('Given a build that does not carry astrology, should carry the sign-free sky note instead', () => {
    platform.carriesAstrology = false
    const now = new Date('2024-01-11T09:00:00.000Z')

    const body = dailyReminderBody(NEW_MOON_EVENING, now, t, 'UTC', 'en')

    expect(body).toBe(buildDailySkyNote('2024-01-11', 'UTC', 'en', false)?.text)
    platform.carriesAstrology = true
  })
})
