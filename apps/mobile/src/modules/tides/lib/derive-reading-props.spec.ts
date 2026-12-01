import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  range: null as string | null,
  sigilDateLine: null as string | null,
  sigilNull: false,
  constellation: null as string | null,
  weekRangeCalls: [] as unknown[][],
}))

vi.mock('./derive-horoscope-sigil', () => ({
  formatWeekRange: (startIso: unknown, endIso: unknown, locale: unknown, timeZone: unknown) => {
    mocks.weekRangeCalls.push([startIso, endIso, locale, timeZone])
    return mocks.range
  },
  deriveHoroscopeSigil: () => (mocks.sigilNull ? null : { dateLine: mocks.sigilDateLine }),
}))

vi.mock('./derive-horoscope-constellation', () => ({
  deriveHoroscopeConstellation: () => mocks.constellation,
}))

import { deriveReadingProps } from './derive-reading-props'

const translate = ((id: string, replace?: Record<string, unknown>) =>
  replace === undefined ? id : `${id}|${Object.values(replace).join(',')}`) as never

const horoscopeWith = (contextJson: unknown): Models.InsightItem =>
  ({
    id: 'horoscope-1',
    title: 'The week asks for less',
    body: 'Some of it will keep.',
    contextJson,
  }) as unknown as Models.InsightItem

const READY_CONTEXT = { weekStart: '2026-08-24T00:00:00.000Z', weekEnd: '2026-08-31T00:00:00.000Z' }

const derive = (overrides: Partial<Parameters<typeof deriveReadingProps>[0]> = {}) =>
  deriveReadingProps({
    isPremium: true,
    status: 'ready',
    horoscope: horoscopeWith(READY_CONTEXT),
    language: 'en',
    t: translate,
    timeZone: 'Europe/Madrid',
    reduceMotion: false,
    ...overrides,
  })

describe('[deriveReadingProps] when there is no hero to show', () => {
  beforeEach(() => {
    mocks.range = 'Aug 24 – 31'
    mocks.sigilDateLine = null
    mocks.sigilNull = false
    mocks.constellation = null
    mocks.weekRangeCalls = []
  })

  it('Given a reader without Tides+, should return nothing even when a horoscope is in hand', () => {
    expect(derive({ isPremium: false })).toBeNull()
  })

  it('Given no horoscope was composed for this week, should return nothing', () => {
    expect(derive({ status: 'absent' })).toBeNull()
  })

  it('Given the week is still being composed, should return nothing — the top slot stays empty while it gathers', () => {
    expect(derive({ status: 'pending', horoscope: null })).toBeNull()
  })

  it('Given the week is ready but the row is missing, should return nothing rather than an empty card', () => {
    expect(derive({ horoscope: null })).toBeNull()
  })
})

describe('[deriveReadingProps] the composed week', () => {
  beforeEach(() => {
    mocks.range = 'Aug 24 – 31'
    mocks.sigilDateLine = null
    mocks.sigilNull = false
    mocks.constellation = null
    mocks.weekRangeCalls = []
  })

  it('Given a well-formed week, should carry its title, body, range and reading label', () => {
    mocks.constellation = 'leo'

    expect(derive()).toEqual({
      eyebrow: 'notice.horoscope.eyebrow|Aug 24 – 31',
      title: 'The week asks for less',
      body: 'Some of it will keep.',
      weekRange: 'Aug 24 – 31',
      weekStartIso: READY_CONTEXT.weekStart,
      weekEndIso: READY_CONTEXT.weekEnd,
      constellationSign: 'leo',
      dateLine: null,
      a11yLabel:
        'notice.horoscope.eyebrow|Aug 24 – 31. The week asks for less. Some of it will keep.',
      a11yHintOpen: 'notice.horoscope.a11y.expand',
      reduceMotion: false,
    })
  })

  it('Given the reader asked for less motion, should pass that down to the card', () => {
    expect(derive({ reduceMotion: true })).toMatchObject({ reduceMotion: true })
  })
})

describe('[deriveReadingProps] the date line only speaks when it says something new', () => {
  beforeEach(() => {
    mocks.range = 'Aug 24 – 31'
    mocks.sigilDateLine = null
    mocks.sigilNull = false
    mocks.constellation = null
    mocks.weekRangeCalls = []
  })

  it('Given the sky has a closer date than the week itself, should frame it as the closest moment', () => {
    mocks.sigilDateLine = 'Aug 27'

    expect(derive()).toMatchObject({ dateLine: 'notice.frame.closest|Aug 27' })
  })

  it('Given the sigil only repeats the week range, should stay quiet rather than say it twice', () => {
    mocks.sigilDateLine = 'Aug 24 – 31'

    expect(derive()).toMatchObject({ dateLine: null })
  })

  it('Given no sigil at all, should leave the date line empty', () => {
    mocks.sigilNull = true

    expect(derive()).toMatchObject({ dateLine: null })
  })
})

describe('[deriveReadingProps] the context it is handed cannot be trusted', () => {
  beforeEach(() => {
    mocks.range = 'Aug 24 – 31'
    mocks.sigilDateLine = null
    mocks.sigilNull = false
    mocks.constellation = null
    mocks.weekRangeCalls = []
  })

  it.each([
    ['null', null],
    ['a bare string', 'week'],
    ['a number', 7],
    ['undefined', undefined],
  ])(
    'Given a context that is %s, should still render the week without its dates',
    (_label, ctx) => {
      expect(derive({ horoscope: horoscopeWith(ctx) })).toMatchObject({
        weekStartIso: null,
        weekEndIso: null,
      })
    },
  )

  it('Given a context whose week bounds are not strings, should keep them out of the shared card', () => {
    expect(
      derive({ horoscope: horoscopeWith({ weekStart: 1756000000000, weekEnd: null }) }),
    ).toMatchObject({ weekStartIso: null, weekEndIso: null })
  })

  it('Given a context whose week bounds are not strings, should still let the formatter decide the range', () => {
    derive({ horoscope: horoscopeWith({ weekStart: 1756000000000, weekEnd: null }) })

    expect(mocks.weekRangeCalls[0]?.slice(0, 2)).toEqual([1756000000000, null])
  })

  it('Given the formatter rejects the week bounds, should leave the range empty and still show the card', () => {
    mocks.range = null

    expect(derive()).toMatchObject({
      weekRange: '',
      eyebrow: 'notice.horoscope.eyebrow|',
    })
  })
})
