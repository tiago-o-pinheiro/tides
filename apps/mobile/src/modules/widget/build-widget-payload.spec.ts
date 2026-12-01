import { describe, expect, it, vi } from 'vitest'
import { localDayKeyOf } from '@tides/astro'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

const sentryMocks = vi.hoisted(() => ({ captureException: vi.fn() }))
vi.mock('@sentry/react-native', () => ({ captureException: sentryMocks.captureException }))

const userCacheMocks = vi.hoisted(() => ({ readUserCache: vi.fn(async () => null as unknown) }))
vi.mock('../../core/services/auth/user-cache', () => ({
  readUserCache: userCacheMocks.readUserCache,
}))

import { buildWidgetPayload } from './build-widget-payload'
import { WIDGET_DAY_HORIZON } from './payload.types'

const NOW = new Date('2026-08-07T10:00:00.000Z')
const UTC = 'UTC'

describe('[buildWidgetPayload]', () => {
  it('Given a normal week, should return exactly WIDGET_DAY_HORIZON consecutive local civil days starting at today', async () => {
    const payload = await buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
    })

    expect(payload?.days).toHaveLength(WIDGET_DAY_HORIZON)
    expect(payload?.days[0]?.dayKey).toBe(localDayKeyOf(NOW, UTC))

    const dayKeys = payload!.days.map((day) => day.dayKey)
    for (let index = 1; index < dayKeys.length; index += 1) {
      const previous = new Date(`${dayKeys[index - 1]}T00:00:00.000Z`)
      const current = new Date(`${dayKeys[index]}T00:00:00.000Z`)
      const deltaDays =
        (current.getTime() - previous.getTime()) / (24 * 60 * 60 * 1000)
      expect(deltaDays).toBe(1)
    }
  })

  it('Given the same (now, timeZone, locale) built twice, should return deep-equal payloads', async () => {
    const first = await buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: { dayKey: '2026-08-07', moodIdx: 2 },
    })
    const second = await buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: { dayKey: '2026-08-07', moodIdx: 2 },
    })

    expect(second).toEqual(first)
  })

  it('Given two different locales, should localize the sky note text differently', async () => {
    const en = await buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
    })
    const es = await buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'es',
      today: null,
    })

    expect(en?.days[0]?.skyNoteText).not.toBeNull()
    expect(es?.days[0]?.skyNoteText).not.toBeNull()
    expect(en?.days[0]?.skyNoteText).not.toBe(es?.days[0]?.skyNoteText)
  })

  it('Given the 2024-01-11 new moon, should stamp that day’s skyNoteFamily as "lunation" (Ruling 4 precedence data)', async () => {
    const payload = await buildWidgetPayload({
      now: new Date('2024-01-11T10:00:00.000Z'),
      timeZone: UTC,
      locale: 'en',
      today: null,
    })

    expect(payload?.days[0]?.skyNoteFamily).toBe('lunation')
  })

  it('Given a horizon that spans the Europe/Madrid spring-forward transition, should still yield 7 distinct consecutive dayKeys with no duplicate and no gap', async () => {
    const beforeSpringForward = new Date('2026-03-25T09:00:00.000Z')
    const payload = await buildWidgetPayload({
      now: beforeSpringForward,
      timeZone: 'Europe/Madrid',
      locale: 'en',
      today: null,
    })

    const dayKeys = payload!.days.map((day) => day.dayKey)
    expect(new Set(dayKeys).size).toBe(WIDGET_DAY_HORIZON)

    for (let index = 1; index < dayKeys.length; index += 1) {
      const previous = new Date(`${dayKeys[index - 1]}T00:00:00.000Z`)
      const current = new Date(`${dayKeys[index]}T00:00:00.000Z`)
      const deltaDays =
        (current.getTime() - previous.getTime()) / (24 * 60 * 60 * 1000)
      expect(deltaDays).toBe(1)
    }
  })

  it('Given a horizon that spans the Europe/Madrid fall-back transition (the 25-hour day), should still yield 7 distinct consecutive dayKeys with no duplicate and no gap', async () => {
    const beforeFallBack = new Date('2026-10-21T09:00:00.000Z')
    const payload = await buildWidgetPayload({
      now: beforeFallBack,
      timeZone: 'Europe/Madrid',
      locale: 'en',
      today: null,
    })

    const dayKeys = payload!.days.map((day) => day.dayKey)
    expect(dayKeys).toEqual([
      '2026-10-21',
      '2026-10-22',
      '2026-10-23',
      '2026-10-24',
      '2026-10-25',
      '2026-10-26',
      '2026-10-27',
    ])
    expect(new Set(dayKeys).size).toBe(WIDGET_DAY_HORIZON)

    for (let index = 1; index < dayKeys.length; index += 1) {
      const previous = new Date(`${dayKeys[index - 1]}T00:00:00.000Z`)
      const current = new Date(`${dayKeys[index]}T00:00:00.000Z`)
      const deltaDays =
        (current.getTime() - previous.getTime()) / (24 * 60 * 60 * 1000)
      expect(deltaDays).toBe(1)
    }
  })

  it('Given the Europe/Madrid spring-forward and fall-back transition days, should sample the moon at genuine 12:00 local wall-clock time, not midnight+12h', async () => {
    vi.resetModules()
    const sampledInstants: Date[] = []
    vi.doMock('@tides/astro', async () => {
      const actual =
        await vi.importActual<typeof import('@tides/astro')>('@tides/astro')
      return {
        ...actual,
        getSky: (date: Date) => {
          sampledInstants.push(date)
          return actual.getSky(date)
        },
      }
    })

    const { buildWidgetPayload: buildWithSpy } = await import(
      './build-widget-payload'
    )

    await buildWithSpy({
      now: new Date('2026-03-25T09:00:00.000Z'),
      timeZone: 'Europe/Madrid',
      locale: 'en',
      today: null,
      astrologyEnabled: true,
    })
    await buildWithSpy({
      now: new Date('2026-10-21T09:00:00.000Z'),
      timeZone: 'Europe/Madrid',
      locale: 'en',
      today: null,
      astrologyEnabled: true,
    })

    const madridWallClock = (instant: Date): string =>
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Madrid',
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(instant)

    const springForwardSample = sampledInstants.find((instant) =>
      instant.toISOString().startsWith('2026-03-29'),
    )
    const fallBackSample = sampledInstants.find((instant) =>
      instant.toISOString().startsWith('2026-10-25'),
    )

    expect(springForwardSample).toBeDefined()
    expect(fallBackSample).toBeDefined()
    expect(springForwardSample?.toISOString()).toBe('2026-03-29T10:00:00.000Z')
    expect(fallBackSample?.toISOString()).toBe('2026-10-25T11:00:00.000Z')
    expect(madridWallClock(springForwardSample!)).toBe('12:00:00')
    expect(madridWallClock(fallBackSample!)).toBe('12:00:00')

    vi.doUnmock('@tides/astro')
    vi.resetModules()
  })

  it('Given today, should sample the moon at the real current instant so the illumination matches what Today shows, not at local noon', async () => {
    vi.resetModules()
    const sampledInstants: Date[] = []
    vi.doMock('@tides/astro', async () => {
      const actual =
        await vi.importActual<typeof import('@tides/astro')>('@tides/astro')
      return {
        ...actual,
        getSky: (date: Date) => {
          sampledInstants.push(date)
          return actual.getSky(date)
        },
      }
    })

    const { buildWidgetPayload: buildWithSpy } = await import(
      './build-widget-payload'
    )

    await buildWithSpy({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
      astrologyEnabled: true,
    })

    expect(sampledInstants[0]?.toISOString()).toBe(NOW.toISOString())
    expect(sampledInstants[1]?.toISOString()).not.toBe(NOW.toISOString())

    vi.doUnmock('@tides/astro')
    vi.resetModules()
  })

  it('Given the moon sign the ephemeris returns is not a known zodiac sign, should emit null rather than a raw English name', async () => {
    vi.resetModules()
    vi.doMock('@tides/astro', async () => {
      const actual =
        await vi.importActual<typeof import('@tides/astro')>('@tides/astro')
      return {
        ...actual,
        getSky: (date: Date) => {
          const real = actual.getSky(date)
          return { ...real, moon: { ...real.moon, sign: 'Ophiuchus' } }
        },
      }
    })

    const { buildWidgetPayload: buildWithStubbedSky } = await import(
      './build-widget-payload'
    )
    const payload = await buildWithStubbedSky({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
    })

    for (const day of payload!.days) {
      expect(day.moonSignName).toBeNull()
    }

    vi.doUnmock('@tides/astro')
    vi.resetModules()
  })

  it('Given a systematically throwing ephemeris, should represent each day as moon-absent (never a fabricated new moon) and report the failure to Sentry', async () => {
    vi.resetModules()
    sentryMocks.captureException.mockClear()
    vi.doMock('@tides/astro', async () => {
      const actual =
        await vi.importActual<typeof import('@tides/astro')>('@tides/astro')
      return {
        ...actual,
        getSky: () => {
          throw new Error('ephemeris unavailable')
        },
      }
    })

    const { buildWidgetPayload: buildWithThrowingSky } = await import(
      './build-widget-payload'
    )
    const payload = await buildWithThrowingSky({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
    })

    expect(payload?.days).toHaveLength(WIDGET_DAY_HORIZON)
    for (const day of payload!.days) {
      expect(day.phaseName).toBeNull()
      expect(day.moonSignName).toBeNull()
      expect(day.illumination).toBeNull()
      expect(day.waxing).toBeNull()
    }
    expect(sentryMocks.captureException).toHaveBeenCalledTimes(WIDGET_DAY_HORIZON)

    vi.doUnmock('@tides/astro')
    vi.resetModules()
  })

  it('Given the build is in progress, should still be unsettled after a single JS-thread turn, proving it yields across many turns rather than finishing synchronously', async () => {
    let settled = false
    const buildPromise = buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
    })
    void buildPromise.then(() => {
      settled = true
    })

    await new Promise<void>((resolve) => setTimeout(resolve, 0))
    expect(settled).toBe(false)

    await buildPromise
    expect(settled).toBe(true)
  })

  it('Given shouldContinue reports false before the first day, should return null and never touch the ephemeris', async () => {
    vi.resetModules()
    const getSkySpy = vi.fn()
    vi.doMock('@tides/astro', async () => {
      const actual =
        await vi.importActual<typeof import('@tides/astro')>('@tides/astro')
      return { ...actual, getSky: getSkySpy }
    })

    const { buildWidgetPayload: buildWithSpy } = await import(
      './build-widget-payload'
    )

    const payload = await buildWithSpy({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
      shouldContinue: () => false,
    })

    expect(payload).toBeNull()
    expect(getSkySpy).not.toHaveBeenCalled()

    vi.doUnmock('@tides/astro')
    vi.resetModules()
  })

  it('Given shouldContinue flips to false partway through the horizon, should stop early and return null rather than a partial payload', async () => {
    let callsBeforeCancel = 0
    const shouldContinue = () => {
      callsBeforeCancel += 1
      return callsBeforeCancel <= 2
    }

    const payload = await buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
      shouldContinue,
    })

    expect(payload).toBeNull()
    expect(callsBeforeCancel).toBeLessThan(WIDGET_DAY_HORIZON)
  })

  it('Given a saved southern latitude, should mark the payload southern so the widget process can mirror the limb', async () => {
    userCacheMocks.readUserCache.mockResolvedValueOnce({ id: 'u', locationLat: -23.55 })

    const payload = await buildWidgetPayload({ now: NOW, timeZone: UTC, locale: 'pt-br', today: null })

    expect(payload?.southern).toBe(true)
  })

  it('Given a saved northern latitude under a Spanish locale, should mark it northern — the hemisphere never follows the language', async () => {
    userCacheMocks.readUserCache.mockResolvedValueOnce({ id: 'u', locationLat: 41.39 })

    const payload = await buildWidgetPayload({ now: NOW, timeZone: UTC, locale: 'es', today: null })

    expect(payload?.southern).toBe(false)
  })

  it('Given no saved location, should omit the field entirely rather than assert a hemisphere', async () => {
    userCacheMocks.readUserCache.mockResolvedValueOnce(null)

    const payload = await buildWidgetPayload({ now: NOW, timeZone: UTC, locale: 'en', today: null })

    expect(payload).not.toHaveProperty('southern')
  })

  it('Given the hemisphere is read once per build, should not add a per-day cost to the seven-day horizon', async () => {
    userCacheMocks.readUserCache.mockClear()

    await buildWidgetPayload({ now: NOW, timeZone: UTC, locale: 'en', today: null })

    expect(userCacheMocks.readUserCache).toHaveBeenCalledTimes(1)
  })

  it('Given a cancelled build, should never pay for the hemisphere read at all', async () => {
    userCacheMocks.readUserCache.mockClear()

    await buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
      shouldContinue: () => false,
    })

    expect(userCacheMocks.readUserCache).not.toHaveBeenCalled()
  })

  it('Given the short whisper is retired, should write each day with only the fields the renderer reads', async () => {
    const payload = await buildWidgetPayload({ now: NOW, timeZone: UTC, locale: 'es', today: null })

    for (const day of payload!.days) {
      expect(Object.keys(day).sort()).toEqual([
        'anticipationFamily',
        'anticipationText',
        'dayKey',
        'illumination',
        'moonSignName',
        'phaseName',
        'skyNoteFamily',
        'skyNoteText',
        'waxing',
      ])
    }
  })
})

const SIGN_FREE_CAPABLE_FAMILIES = new Set(['lunation', 'quarter-moon'])

describe('[buildWidgetPayload] astrologyEnabled = false (layer off)', () => {

  it('Given the layer is off, should never emit a moonSignName on any day, even a station-phase moon', async () => {
    const payload = await buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
      astrologyEnabled: false,
    })

    for (const day of payload!.days) {
      expect(day.moonSignName).toBeNull()
    }
  })

  it('Given the layer is off, should keep a sign-free note on a lunation/quarter-moon day and fall back to the moon-glow ambient note (never null) on any other day', async () => {
    const on = await buildWidgetPayload({ now: NOW, timeZone: UTC, locale: 'en', today: null })
    const off = await buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
      astrologyEnabled: false,
    })

    for (let i = 0; i < on!.days.length; i += 1) {
      const onDay = on!.days[i]!
      const offDay = off!.days[i]!
      if (!onDay.skyNoteFamily) continue
      // The moon-glow fallback (Ruling 2, astrology-layer-qa-design-rulings.md)
      // guarantees skyNoteText is never null on a layer-off day, whether or
      // not the winning on-layer family was sign-free-capable.
      expect(offDay.skyNoteText).not.toBeNull()
      if (SIGN_FREE_CAPABLE_FAMILIES.has(onDay.skyNoteFamily)) {
        // An eclipse lunation renders the same already-sign-free line either
        // way (eclipses stay core, unaffected by signFree) — only a
        // non-eclipse lunation/quarter-moon day is guaranteed to differ.
        expect(offDay.skyNoteFamily).toBe(onDay.skyNoteFamily)
      } else {
        // Neither moon-glow's own placeholder family nor the real,
        // sign-bearing on-layer family survives — moon-glow never competes
        // on the SkyNoteFamily ladder (family stays null by design).
        expect(offDay.skyNoteFamily).toBeNull()
      }
    }
  })

  it('Given astrologyEnabled omitted on a fresh install, should default to the sign-free layer', async () => {
    const withDefault = await buildWidgetPayload({ now: NOW, timeZone: UTC, locale: 'en', today: null })
    const explicitlyOff = await buildWidgetPayload({
      now: NOW,
      timeZone: UTC,
      locale: 'en',
      today: null,
      astrologyEnabled: false,
    })
    expect(withDefault).toEqual(explicitlyOff)
    expect(withDefault?.days.every((day) => day.moonSignName === null)).toBe(true)
  })
})
