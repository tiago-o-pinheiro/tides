import { describe, it, expect, vi } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'
import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import { encodeInsight } from './_encode-insight'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const insightRow = (
  overrides: Partial<PrismaInsightItem> = {},
): PrismaInsightItem => ({
  id: 'insight-1',
  userId: 'user-1',
  moodEntryId: null,
  cadence: 'daily',
  source: 'canned',
  locale: 'es',
  title: 'Title',
  body: 'Body',
  contextJson: { templateId: 'current-moon-mood' },
  readingJson: null,
  weeklyWindowKey: null,
  civilDayKey: null,
  templateId: null,
  createdAt: new Date('2026-06-30T05:48:00.000Z'),
  ...overrides,
})

describe('[encodeInsight]', () => {
  it('passes exact day evidence through the real insight encoder while keeping complete legacy title/body and context', () => {
    const dayEvidence = {
      version: 1, from: '2026-01-01', to: '2026-01-02',
      groups: [
        { conditionKey: 'clear', days: [{ localDayKey: '2026-01-01', moodSlot: 4 }] },
        { conditionKey: 'rain', days: [{ localDayKey: '2026-01-02', moodSlot: null }] },
      ],
    }
    const row = insightRow({ cadence: 'pattern', contextJson: {
      templateId: 'pattern-weather-kind', variable: 'weather-kind', direction: 'higher',
      lagFrame: 'same-day', manifestVersion: 1, dayEvidence,
    } })
    const encoded = encodeInsight(row)
    expect(encoded.title).toBe(row.title)
    expect(encoded.body).toBe(row.body)
    expect(encoded.contextJson).toEqual({
      templateId: 'pattern-weather-kind', patternVariable: 'weather-kind', direction: 'higher',
      lagFrame: 'same-day', manifestVersion: 1, dayEvidence,
    })
    const legacy = insightRow({ cadence: 'pattern', contextJson: { templateId: 'pattern-cloud' } })
    expect(encodeInsight(legacy).contextJson).toEqual({ templateId: 'pattern-cloud' })
  })
  it('Given a weekly row whose week held no entry with a mood, should leave the averages off the wire rather than send a null', () => {
    const row = insightRow({
      cadence: 'weekly',
      source: 'ai',
      weeklyWindowKey: '2026-07-13|es',
      contextJson: {
        avgIntensity: null,
        avgValence: null,
        weekStart: '2026-07-13',
        weekEnd: '2026-07-20',
        entryCount: 2,
        daysWithEntries: 2,
      },
    })

    expect(encodeInsight(row).contextJson).toEqual({ weekStart: '2026-07-13', weekEnd: '2026-07-20', entryCount: 2 })
  })

  it('Given an Eco baseline transit-aspect row, should pass through the astro-geometry fields the client reads for glyphs and the date line', () => {
    const row = insightRow({
      cadence: 'daily',
      source: 'canned',
      contextJson: {
        templateId: 'transit-aspect-to-natal',
        transitPlanet: 'mars',
        aspectType: 'square',
        sign: 'aries',
        phase: 'waxing',
        windowStart: '2026-06-28T00:00:00.000Z',
        windowEnd: '2026-07-02T00:00:00.000Z',
        exactAt: '2026-06-30T05:48:00.000Z',
        natalTarget: { kind: 'planet', key: 'moon' },
      },
    })

    const encoded = encodeInsight(row)

    expect(encoded.contextJson).toEqual({
      templateId: 'transit-aspect-to-natal',
      transitPlanet: 'mars',
      aspectType: 'square',
      sign: 'aries',
      phase: 'waxing',
      windowStart: '2026-06-28T00:00:00.000Z',
      windowEnd: '2026-07-02T00:00:00.000Z',
      exactAt: '2026-06-30T05:48:00.000Z',
      natalTarget: { kind: 'planet', key: 'moon' },
    })
  })

  it('Given an Eco transit-aspect row shaped exactly as the selector writes it, should whitelist separation/exactInDays/tier alongside the existing geometry, and drop orb/natalHouse — the fields THE SKY row scores on', () => {
    const row = insightRow({
      cadence: 'daily',
      source: 'canned',
      contextJson: {
        templateId: 'transit-aspect-mars-moon-square',
        transitPlanet: 'mars',
        natalTarget: { kind: 'planet', key: 'moon' },
        aspectType: 'square',
        phase: 'applying',
        separation: 0.8,
        orb: 3,
        exactInDays: 1.2,
        natalHouse: null,
        tier: 'half',
        windowStart: '2026-06-28T00:00:00.000Z',
        windowEnd: '2026-07-02T00:00:00.000Z',
        exactAt: '2026-06-30T05:48:00.000Z',
      },
    })

    const encoded = encodeInsight(row)

    expect(encoded.contextJson).toEqual({
      templateId: 'transit-aspect-mars-moon-square',
      transitPlanet: 'mars',
      natalTarget: { kind: 'planet', key: 'moon' },
      aspectType: 'square',
      phase: 'applying',
      separation: 0.8,
      exactInDays: 1.2,
      tier: 'half',
      windowStart: '2026-06-28T00:00:00.000Z',
      windowEnd: '2026-07-02T00:00:00.000Z',
      exactAt: '2026-06-30T05:48:00.000Z',
    })
  })

  it('Given an Eco lunar-event-on-natal row shaped exactly as the selector writes it, should whitelist isEclipse and separation', () => {
    const row = insightRow({
      cadence: 'daily',
      source: 'canned',
      contextJson: {
        templateId: 'lunar-event-full-moon-on-natal-sun',
        event: 'full',
        natalTarget: 'sun',
        separation: 0.3,
        isEclipse: true,
        tier: 'full',
        windowStart: '2026-06-23T00:00:00.000Z',
        windowEnd: '2026-07-07T00:00:00.000Z',
        exactAt: '2026-06-30T05:48:00.000Z',
      },
    })

    const encoded = encodeInsight(row)

    expect(encoded.contextJson).toEqual({
      templateId: 'lunar-event-full-moon-on-natal-sun',
      separation: 0.3,
      isEclipse: true,
      tier: 'full',
      windowStart: '2026-06-23T00:00:00.000Z',
      windowEnd: '2026-07-07T00:00:00.000Z',
      exactAt: '2026-06-30T05:48:00.000Z',
    })
  })

  it('Given an Eco row with a tier value outside the full/half/minimal union, should drop only tier and encode the rest without throwing', () => {
    const row = insightRow({
      cadence: 'daily',
      source: 'canned',
      contextJson: {
        templateId: 'transit-aspect-mars-moon-square',
        transitPlanet: 'mars',
        tier: 'premium',
        separation: 0.8,
      },
    })

    const encoded = encodeInsight(row)

    expect(encoded.contextJson).toEqual({
      templateId: 'transit-aspect-mars-moon-square',
      transitPlanet: 'mars',
      separation: 0.8,
    })
    expect(encoded.contextJson).not.toHaveProperty('tier')
  })

  it('Given a horoscope row, should whitelist the digest geometry the hero card renders (tier, week, transits, lunation, mercury, sunSeason) and drop unknown extras', () => {
    const row = insightRow({
      cadence: 'horoscope',
      source: 'ai',
      title: 'La semana que viene',
      body: 'Venus se acerca a tu Luna...',
      weeklyWindowKey: '2026-07-06',
      contextJson: {
        tier: 'full',
        weekStart: '2026-07-06T00:00:00.000Z',
        weekEnd: '2026-07-13T00:00:00.000Z',
        sunSeason: { sign: 'Cancer' },
        transits: [
          {
            transitPlanet: 'venus',
            natalTarget: { kind: 'planet', key: 'moon' },
            aspectType: 'trine',
            phase: 'applying',
            peaksThisWeek: true,
            exactDate: '2026-07-09T12:00:00.000Z',
            tightness: 0.5,
            house: 5,
            themeToken: 'softening-feeling',
          },
        ],
        lunation: {
          kind: 'new',
          isEclipse: false,
          sign: 'Cancer',
          exactDate: '2026-07-08T00:00:00.000Z',
          isHeadline: false,
        },
        mercuryStation: null,
        cuspUncertainBodies: ['moon'],
        rawInternalNote: 'should not ship',
      },
    })

    const encoded = encodeInsight(row)

    expect(encoded.title).toBe('La semana que viene')
    expect(encoded.body).toBe('Venus se acerca a tu Luna...')
    expect(encoded.contextJson).toEqual({
      tier: 'full',
      weekStart: '2026-07-06T00:00:00.000Z',
      weekEnd: '2026-07-13T00:00:00.000Z',
      sunSeason: { sign: 'Cancer' },
      transits: [
        {
          transitPlanet: 'venus',
          natalTarget: { kind: 'planet', key: 'moon' },
          aspectType: 'trine',
          phase: 'applying',
          peaksThisWeek: true,
          exactDate: '2026-07-09T12:00:00.000Z',
          tightness: 0.5,
          house: 5,
          themeToken: 'softening-feeling',
        },
      ],
      lunation: {
        kind: 'new',
        isEclipse: false,
        sign: 'Cancer',
        exactDate: '2026-07-08T00:00:00.000Z',
        isHeadline: false,
      },
    })
  })

  it('Given a row whose contextJson carries an eventKey, should pass it through so the client can record glimpse cooldown tuples', () => {
    const row = insightRow({
      contextJson: {
        templateId: 'transit-aspect-mars-moon-conjunction',
        eventKey: 'transit-aspect-mars-moon-conjunction',
        phase: 'applying',
      },
    })

    const encoded = encodeInsight(row)

    expect(encoded.contextJson).toEqual({
      templateId: 'transit-aspect-mars-moon-conjunction',
      eventKey: 'transit-aspect-mars-moon-conjunction',
      phase: 'applying',
    })
  })

  it('Given a pattern row, should pass through templateId/eventKey plus the additive patternVariable/direction/lagFrame/manifestVersion fields, dropping the audit-only stats (p, q, n, coverage, halfSplit)', () => {
    const row = insightRow({
      cadence: 'pattern',
      source: 'canned',
      title: 'Warmer days',
      body: 'On warmer days, your intensity tends to rise.',
      contextJson: {
        schemaKind: 'pattern-audit',
        manifestVersion: 1,
        rho: 0.42,
        p: 0.01,
        q: 0.02,
        n: 70,
        windowDays: 120,
        halfSplit: { a: 0.4, b: 0.44 },
        coverage: 0.8,
        templateId: 'pattern-warmth',
        variable: 'temperatureC',
        direction: 'higher',
        lagFrame: 'same-day',
        requiredTier: 'core',
        eventKey: 'temperatureC:higher:same-day',
      },
    })

    const encoded = encodeInsight(row)

    expect(encoded.contextJson).toEqual({
      templateId: 'pattern-warmth',
      eventKey: 'temperatureC:higher:same-day',
      patternVariable: 'temperatureC',
      direction: 'higher',
      lagFrame: 'same-day',
      manifestVersion: 1,
    })
  })

  it('Given a pattern row with a malformed direction/lagFrame outside the literal union, should drop only those keys and encode the rest without throwing', () => {
    const row = insightRow({
      cadence: 'pattern',
      source: 'canned',
      title: 'Warmer days',
      body: 'On warmer days, your intensity tends to rise.',
      contextJson: {
        schemaKind: 'pattern-audit',
        manifestVersion: 1,
        templateId: 'pattern-warmth',
        variable: 'temperatureC',
        direction: 'sideways',
        lagFrame: 'next-week',
        requiredTier: 'core',
        eventKey: 'temperatureC:sideways:next-week',
      },
    })

    let encoded: ReturnType<typeof encodeInsight> | undefined
    expect(() => {
      encoded = encodeInsight(row)
    }).not.toThrow()

    expect(encoded?.contextJson).toEqual({
      templateId: 'pattern-warmth',
      eventKey: 'temperatureC:sideways:next-week',
      patternVariable: 'temperatureC',
      manifestVersion: 1,
    })
    expect(encoded?.contextJson).not.toHaveProperty('direction')
    expect(encoded?.contextJson).not.toHaveProperty('lagFrame')
  })

  it('Given a moon-recurrence row, should carry the station, the instant, the counts and the eligibility flags rather than reduce the context to a templateId', () => {
    const row = insightRow({
      cadence: 'moon-recurrence',
      templateId: 'moon-recurrence-full',
      weeklyWindowKey: 'full:2026-08-26',
      title: '',
      body: '',
      contextJson: {
        schemaKind: 'moon-recurrence',
        version: 1,
        templateId: 'moon-recurrence-full',
        requiredTier: 'core',
        station: 'full',
        stationInstant: '2026-08-26T04:12:00.000Z',
        priorInstanceCount: 3,
        missedLunations: 1,
        medianIntensity: 3,
        moodSide: 'above',
        eligible: { recurrence: true, mood: true },
        suppressed: {
          eclipse: false,
          lunarPattern: false,
          anyPattern: false,
          resurfacingOff: false,
          moodClauseRetired: false,
        },
        windowDays: 180,
        evaluatedAt: '2026-08-26T09:00:00.000Z',
      },
    })

    const encoded = encodeInsight(row)

    expect(encoded.contextJson).toEqual({
      templateId: 'moon-recurrence-full',
      moonRecurrence: {
        station: 'full',
        stationInstant: '2026-08-26T04:12:00.000Z',
        priorInstanceCount: 3,
        missedLunations: 1,
        moodSide: 'above',
        eligible: { recurrence: true, mood: true },
      },
    })
  })

  it('Given a moon-recurrence row with a page kept with no mood, should keep the mood-instance count off the wire and encode the rest as before', () => {
    const context = {
      templateId: 'moon-recurrence-full',
      station: 'full',
      stationInstant: '2026-06-29T23:57:00.000Z',
      priorInstanceCount: 3,
      missedLunations: 0,
      medianIntensity: 3,
      moodSide: 'above',
      eligible: { recurrence: true, mood: false },
      suppressed: { eclipse: false, lunarPattern: false, anyPattern: false },
    }

    const withMoodLess = encodeInsight(
      insightRow({ cadence: 'moon-recurrence', contextJson: { ...context, moodInstanceCount: 2 } }),
    )
    const withEveryMood = encodeInsight(insightRow({ cadence: 'moon-recurrence', contextJson: context }))

    expect(JSON.stringify(withMoodLess.contextJson)).not.toContain('moodInstanceCount')
    expect(withMoodLess.contextJson).toEqual(withEveryMood.contextJson)
  })

  it('Given a moon-recurrence row, should leave the median intensity and the suppression reasons off the wire — the card renders absence, never a reason for it', () => {
    const row = insightRow({
      cadence: 'moon-recurrence',
      contextJson: {
        templateId: 'moon-recurrence-new',
        station: 'new',
        stationInstant: '2026-08-12T04:12:00.000Z',
        priorInstanceCount: 2,
        missedLunations: 0,
        medianIntensity: 2.5,
        moodSide: null,
        eligible: { recurrence: true, mood: false },
        suppressed: { eclipse: true, lunarPattern: true, anyPattern: true },
      },
    })

    const encoded = encodeInsight(row)

    expect(encoded.contextJson).not.toHaveProperty('medianIntensity')
    expect(encoded.contextJson).not.toHaveProperty('suppressed')
    expect(encoded.contextJson?.moonRecurrence?.moodSide).toBeNull()
    expect(encoded.contextJson?.moonRecurrence?.eligible).toEqual({
      recurrence: true,
      mood: false,
    })
  })

  it('Given a moon-recurrence row missing the station, should drop the whole context rather than ship a half-derived card', () => {
    const row = insightRow({
      cadence: 'moon-recurrence',
      contextJson: {
        templateId: 'moon-recurrence-full',
        stationInstant: '2026-08-26T04:12:00.000Z',
        priorInstanceCount: 3,
        eligible: { recurrence: true, mood: false },
      },
    })

    expect(encodeInsight(row).contextJson).toBeUndefined()
  })

  it('Given every cadence that shipped before the moon branch existed, should encode exactly what it encoded before — the branch is reached only by its own cadence', () => {
    const ecoContext = {
      templateId: 'transit-aspect-to-natal',
      transitPlanet: 'mars',
      natalTarget: { kind: 'planet', key: 'moon' },
      station: 'full',
      stationInstant: '2026-08-26T04:12:00.000Z',
      eligible: { recurrence: true, mood: true },
    }

    for (const cadence of ['daily', 'pattern', 'pattern-eval'] as const) {
      const encoded = encodeInsight(insightRow({ cadence, contextJson: ecoContext }))

      expect(encoded.contextJson).toEqual({
        templateId: 'transit-aspect-to-natal',
        transitPlanet: 'mars',
        natalTarget: { kind: 'planet', key: 'moon' },
      })
      expect(encoded.contextJson).not.toHaveProperty('moonRecurrence')
    }
  })

  it("Given a row whose title ends in the bare verb (composition regression), should log the served tripwire without mutating the encoded payload", () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const row = insightRow({
      id: 'row-broken',
      templateId: 'seasonal-sun-sign',
      locale: 'es',
      title: 'El Sol está en',
      body: 'Body',
      contextJson: { templateId: 'seasonal-sun-sign', schemaVersion: 12 },
    })

    const encoded = encodeInsight(row)

    expect(encoded.title).toBe('El Sol está en')
    expect(consoleErrorSpy).toHaveBeenCalledWith('[insight-title-tripwire] served', {
      id: 'row-broken',
      templateId: 'seasonal-sun-sign',
      locale: 'es',
      createdAt: row.createdAt,
      schemaVersion: 12,
    })

    consoleErrorSpy.mockRestore()
  })

  it('Given a row whose title correctly resolves the sign, should not fire the tripwire', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const row = insightRow({ title: 'El Sol está en Cáncer' })

    encodeInsight(row)

    expect(consoleErrorSpy).not.toHaveBeenCalled()
    consoleErrorSpy.mockRestore()
  })

  it('Given a daily-AI reflection row with no templateId, should strip contextJson so raw reflection text never ships (privacy guard intact)', () => {
    const row = insightRow({
      cadence: 'daily',
      source: 'ai',
      moodEntryId: 'mood-1',
      contextJson: { reflection: 'I felt anxious about the meeting today.' },
    })

    const encoded = encodeInsight(row)

    expect(encoded.contextJson).toBeUndefined()
  })

  describe('reading', () => {
    const READING = {
      version: 1,
      paragraphs: ['Laura te ha llamado esta tarde.', 'El domingo sigue sin nombrarse.'],
      echo: {
        text: 'No sé si llamarla.',
        moodEntryId: 'entry-a',
        localDayKey: '2026-10-06',
        lead: 'Hace dos semanas, no te hablaba.',
        after: 1,
      },
      question: '¿Qué te gustaría decir tú primero?',
      care: false,
    }
    const readingRow = (overrides: Partial<PrismaInsightItem> = {}) =>
      insightRow({ cadence: 'daily', source: 'ai', moodEntryId: 'mood-1', contextJson: {}, readingJson: READING, ...overrides })

    it('Given an AI daily row with a stored reading, should send the reading alongside the body', () => {
      const encoded = encodeInsight(readingRow())

      expect(encoded.reading).toEqual(READING)
      expect(encoded.body).toBe('Body')
    })

    it('Given a row with no reading, should send exactly the keys it sent before the column existed', () => {
      const encoded = encodeInsight(readingRow({ readingJson: null }))

      expect('reading' in encoded).toBe(false)
      expect(Object.keys(encoded).sort()).toEqual(
        ['body', 'cadence', 'createdAt', 'id', 'locale', 'moodEntryId', 'source', 'title', 'userId'].sort(),
      )
    })

    it('Given a reading whose words were swapped for canned prose in another language, should not send the reading', () => {
      const encoded = encodeInsight(readingRow({ source: 'canned', locale: 'en' }), { localeSubstituted: true })

      expect(encoded.reading).toBeUndefined()
    })

    it('Given a reading stored on a row that is not a daily AI row, should not send it', () => {
      expect(encodeInsight(readingRow({ cadence: 'weekly' })).reading).toBeUndefined()
    })

    it('Given a malformed or extra-keyed stored reading, should send only a valid reading and only its wire fields', () => {
      expect(encodeInsight(readingRow({ readingJson: { paragraphs: 'x' } })).reading).toBeUndefined()
      expect(encodeInsight(readingRow({ readingJson: { ...READING, strands: ['a thread'] } })).reading).toEqual(READING)
    })
  })
})

describe('3A pattern evidence through the full insight encoder', () => {
  it('keeps the complete legacy insight and optional detector provenance', () => {
    const dayEvidence = { version: 1, from: '2026-10-01', to: '2026-10-02', groups: [
      { conditionKey: 'day', days: [{ localDayKey: '2026-10-01', moodSlot: 0 }] },
      { conditionKey: 'night', days: [{ localDayKey: '2026-10-02', moodSlot: null }] },
    ] }
    const row = insightRow({ cadence: 'pattern', contextJson: {
      templateId: 'pattern-daylight', variable: 'daylight', direction: 'lower', lagFrame: 'same-day', manifestVersion: 1, dayEvidence,
    } })
    expect(encodeInsight(row)).toEqual({
      id: row.id, userId: row.userId, moodEntryId: null, cadence: 'pattern', source: row.source,
      locale: row.locale, title: row.title, body: row.body, createdAt: row.createdAt.toISOString(),
      contextJson: { templateId: 'pattern-daylight', patternVariable: 'daylight', direction: 'lower', lagFrame: 'same-day', manifestVersion: 1, dayEvidence },
    })
  })
})
