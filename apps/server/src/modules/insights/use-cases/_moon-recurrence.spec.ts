import { describe, it, expect } from 'vitest'
import { resolveCurrentLunarStation } from '@tides/astro'
import {
  MOON_RECURRENCE_MIN_PRIOR_INSTANCES,
  MOON_RECURRENCE_MIN_PRIOR_INSTANCES_WITH_MOOD,
  breaksMoodUnanimity,
  deriveMoonRecurrence,
  moonRecurrenceTemplateId,
  moonRecurrenceWindowKey,
  readMoonRecurrenceContext,
  type MoonRecurrenceEntry,
} from './_moon-recurrence'

const NOW_UNDER_A_FULL_MOON = new Date('2026-06-30T21:00:00Z')
const FULL_MOON_MAY_31 = '2026-05-31T20:00:00Z'
const FULL_MOON_MAY_01 = '2026-05-01T20:00:00Z'
const FULL_MOON_APR_02 = '2026-04-02T05:00:00Z'
const ECLIPSED_FULL_MOON_MAR_03 = '2026-03-03T14:00:00Z'
const EVENING_BEFORE_THE_APR_02_INSTANT = '2026-04-01T20:00:00Z'
const TWO_DAYS_AFTER_THE_APR_02_INSTANT = '2026-04-04T02:00:00Z'

const NOW_UNDER_AN_ECLIPSED_NEW_MOON = new Date('2025-03-29T18:00:00Z')
const NEW_MOON_FEB_28 = '2025-02-28T04:00:00Z'
const NEW_MOON_JAN_29 = '2025-01-29T16:00:00Z'
const NEW_MOON_DEC_30 = '2024-12-31T02:00:00Z'

const ORDINARY_DAYS = [
  '2026-06-10T20:00:00Z',
  '2026-06-12T20:00:00Z',
  '2026-06-16T20:00:00Z',
  '2026-06-18T20:00:00Z',
  '2026-06-20T20:00:00Z',
]

const entry = (
  capturedAt: string,
  intensity: number,
  overrides: Partial<MoonRecurrenceEntry> = {},
): MoonRecurrenceEntry => ({
  id: `entry-${capturedAt}`,
  capturedAt: new Date(capturedAt),
  intensity,
  hasMood: true,
  safetyFlag: false,
  ...overrides,
})

const fillers = (intensity: number, days: readonly string[] = ORDINARY_DAYS): MoonRecurrenceEntry[] =>
  days.map((day) => entry(day, intensity))

const currentFullMoon = resolveCurrentLunarStation(NOW_UNDER_A_FULL_MOON)
const currentNewMoon = resolveCurrentLunarStation(NOW_UNDER_AN_ECLIPSED_NEW_MOON)

const derive = (
  entries: readonly MoonRecurrenceEntry[],
  overrides: {
    now?: Date
    current?: NonNullable<typeof currentFullMoon>
    lunarPatternActive?: boolean
    anyPatternActive?: boolean
    resurfacingEnabled?: boolean
    moodClauseRetired?: boolean
  } = {},
) =>
  deriveMoonRecurrence({
    now: overrides.now ?? NOW_UNDER_A_FULL_MOON,
    current: overrides.current ?? (currentFullMoon as NonNullable<typeof currentFullMoon>),
    entries,
    lunarPatternActive: overrides.lunarPatternActive ?? false,
    anyPatternActive: overrides.anyPatternActive ?? false,
    resurfacingEnabled: overrides.resurfacingEnabled ?? true,
    moodClauseRetired: overrides.moodClauseRetired ?? false,
  })

describe('[deriveMoonRecurrence] the station series', () => {
  it('Given a station occurring now, should resolve it from the sky rather than from the data', () => {
    expect(currentFullMoon).not.toBeNull()
    expect(currentFullMoon?.station).toBe('full')
    expect(currentNewMoon?.station).toBe('new')
  })

  it('Given three prior full moons, should count three instances and no missed lunation', () => {
    const context = derive([
      ...fillers(3),
      entry(FULL_MOON_MAY_31, 3),
      entry(FULL_MOON_MAY_01, 3),
      entry(FULL_MOON_APR_02, 3),
    ])

    expect(context.priorInstanceCount).toBe(3)
    expect(context.missedLunations).toBe(0)
    expect(context.eligible.recurrence).toBe(true)
  })

  it('Given a skipped lunation, should record the gap rather than paper over it', () => {
    const context = derive([...fillers(3), entry(FULL_MOON_MAY_31, 3), entry(FULL_MOON_APR_02, 3)])

    expect(context.priorInstanceCount).toBe(2)
    expect(context.missedLunations).toBe(1)
    expect(context.eligible.recurrence).toBe(true)
  })

  it('Given several entries inside one station window, should count them as one instance', () => {
    const context = derive([
      ...fillers(3),
      entry(EVENING_BEFORE_THE_APR_02_INSTANT, 3),
      entry(FULL_MOON_APR_02, 3),
      entry(FULL_MOON_MAY_01, 3),
    ])

    expect(context.priorInstanceCount).toBe(2)
  })

  it('Given an entry hours before an early-morning station instant, should attach it to that lunation', () => {
    const context = derive([
      ...fillers(3),
      entry(EVENING_BEFORE_THE_APR_02_INSTANT, 3),
      entry(FULL_MOON_MAY_01, 3),
    ])

    expect(context.priorInstanceCount).toBe(2)
  })

  it('Given an entry two days past the instant, should not attach it to the station at all', () => {
    const context = derive([
      ...fillers(3),
      entry(TWO_DAYS_AFTER_THE_APR_02_INSTANT, 3),
      entry(FULL_MOON_MAY_01, 3),
    ])

    expect(context.priorInstanceCount).toBe(1)
    expect(context.eligible.recurrence).toBe(false)
  })

  it('Given a single prior instance, should stay below the recurrence floor', () => {
    const context = derive([...fillers(3), entry(FULL_MOON_MAY_01, 3)])

    expect(MOON_RECURRENCE_MIN_PRIOR_INSTANCES).toBe(2)
    expect(context.priorInstanceCount).toBe(1)
    expect(context.eligible.recurrence).toBe(false)
  })

  it('Given no entries at all, should still report the station occurring now', () => {
    const context = derive([])

    expect(context.priorInstanceCount).toBe(0)
    expect(context.eligible).toEqual({ recurrence: false, mood: false })
    expect(context.stationInstant).toBe(currentFullMoon?.instant)
  })
})

describe('[deriveMoonRecurrence] safetyFlag', () => {
  it('Given a flagged entry at a prior station, should exclude it from the instance count', () => {
    const context = derive([
      ...fillers(3),
      entry(FULL_MOON_MAY_31, 5, { safetyFlag: true }),
      entry(FULL_MOON_MAY_01, 3),
      entry(FULL_MOON_APR_02, 3),
    ])

    expect(context.priorInstanceCount).toBe(2)
  })

  it('Given flagged entries that would move the median, should leave the baseline where it was', () => {
    const unflagged = [
      ...fillers(3, ['2026-06-10T20:00:00Z', '2026-06-12T20:00:00Z']),
      entry(FULL_MOON_MAY_31, 3),
      entry(FULL_MOON_MAY_01, 3),
    ]
    const flagged = [
      '2026-06-14T20:00:00Z',
      '2026-06-16T20:00:00Z',
      '2026-06-18T20:00:00Z',
      '2026-06-20T20:00:00Z',
      '2026-06-22T20:00:00Z',
    ].map((day) => entry(day, 5, { safetyFlag: true }))

    expect(derive([...unflagged, ...flagged]).medianIntensity).toBe(3)
    expect(derive(unflagged).medianIntensity).toBe(3)
  })
})

describe('[deriveMoonRecurrence] the mood guard', () => {
  const heavyInstances = [
    entry(FULL_MOON_MAY_31, 5),
    entry(FULL_MOON_MAY_01, 5),
    entry(FULL_MOON_APR_02, 5),
  ]

  it('Given three unanimous instances a full step from the median, should offer the mood clause', () => {
    const context = derive([...fillers(3), ...heavyInstances])

    expect(context.medianIntensity).toBe(3)
    expect(context.moodSide).toBe('above')
    expect(context.eligible).toEqual({ recurrence: true, mood: true })
  })

  it('Given one instance on the other side of the median, should withhold the mood clause', () => {
    const context = derive([
      ...fillers(3),
      entry(FULL_MOON_MAY_31, 5),
      entry(FULL_MOON_MAY_01, 5),
      entry(FULL_MOON_APR_02, 2),
    ])

    expect(context.moodSide).toBeNull()
    expect(context.eligible).toEqual({ recurrence: true, mood: false })
  })

  it('Given unanimity that never clears a full scale step, should withhold the mood clause', () => {
    const context = derive([
      ...fillers(3, ['2026-06-10T20:00:00Z', '2026-06-12T20:00:00Z']),
      ...fillers(4, ['2026-06-16T20:00:00Z']),
      entry(FULL_MOON_MAY_31, 4),
      entry(FULL_MOON_MAY_01, 4),
      entry(FULL_MOON_APR_02, 4),
    ])

    expect(context.medianIntensity).toBe(4)
    expect(context.moodSide).toBeNull()
    expect(context.eligible.mood).toBe(false)
  })

  it('Given two unanimous instances, should emit recurrence without mood even though the guard passed', () => {
    const context = derive([...fillers(3), entry(FULL_MOON_MAY_31, 5), entry(FULL_MOON_MAY_01, 5)])

    expect(MOON_RECURRENCE_MIN_PRIOR_INSTANCES_WITH_MOOD).toBe(3)
    expect(context.priorInstanceCount).toBe(2)
    expect(context.moodSide).toBe('above')
    expect(context.eligible).toEqual({ recurrence: true, mood: false })
  })

  it('Given unanimously light instances, should read the side as below', () => {
    const context = derive([
      ...fillers(4),
      entry(FULL_MOON_MAY_31, 2),
      entry(FULL_MOON_MAY_01, 2),
      entry(FULL_MOON_APR_02, 2),
    ])

    expect(context.moodSide).toBe('below')
    expect(context.eligible.mood).toBe(true)
  })

  it('Given resurfacing turned off, should keep the pure sentence and drop the clause', () => {
    const context = derive([...fillers(3), ...heavyInstances], { resurfacingEnabled: false })

    expect(context.eligible).toEqual({ recurrence: true, mood: false })
    expect(context.suppressed.resurfacingOff).toBe(true)
  })

  it('Given any live pattern row, should drop the clause and keep the pure sentence', () => {
    const context = derive([...fillers(3), ...heavyInstances], { anyPatternActive: true })

    expect(context.eligible).toEqual({ recurrence: true, mood: false })
  })

  it('Given a live lunar pattern row, should suppress the whole card', () => {
    const context = derive([...fillers(3), ...heavyInstances], {
      lunarPatternActive: true,
      anyPatternActive: true,
    })

    expect(context.eligible).toEqual({ recurrence: false, mood: false })
  })

  it('Given the clause already retired for this station, should never offer it again', () => {
    const context = derive([...fillers(3), ...heavyInstances], { moodClauseRetired: true })

    expect(context.moodSide).toBe('above')
    expect(context.eligible).toEqual({ recurrence: true, mood: false })
  })
})

describe('[breaksMoodUnanimity]', () => {
  it('Given three instances that no longer agree, should report the data as reversed', () => {
    const context = derive([
      ...fillers(3),
      entry(FULL_MOON_MAY_31, 5),
      entry(FULL_MOON_MAY_01, 5),
      entry(FULL_MOON_APR_02, 2),
    ])

    expect(breaksMoodUnanimity(context)).toBe(true)
  })

  it('Given fewer than three instances, should not treat thin data as a reversal', () => {
    const context = derive([...fillers(3), entry(FULL_MOON_MAY_31, 5), entry(FULL_MOON_MAY_01, 2)])

    expect(breaksMoodUnanimity(context)).toBe(false)
  })

  it('Given a suppression rather than a reversal, should not treat it as a reversal', () => {
    const context = derive(
      [
        ...fillers(3),
        entry(FULL_MOON_MAY_31, 5),
        entry(FULL_MOON_MAY_01, 5),
        entry(FULL_MOON_APR_02, 5),
      ],
      { anyPatternActive: true },
    )

    expect(context.eligible.mood).toBe(false)
    expect(breaksMoodUnanimity(context)).toBe(false)
  })
})

describe('[deriveMoonRecurrence] an entry kept with no mood', () => {
  const MOOD_LESS_DAYS = [
    '2026-06-05T20:00:00Z',
    '2026-06-07T20:00:00Z',
    '2026-06-08T20:00:00Z',
    '2026-06-09T20:00:00Z',
    '2026-06-22T20:00:00Z',
    '2026-06-24T20:00:00Z',
  ]
  const moodLess = (capturedAt: string) => entry(capturedAt, 3, { hasMood: false })

  it('Given a mood-less page at a prior full moon, should count it as a time written but give it no vote on the mood', () => {
    const context = derive([
      ...fillers(3),
      entry(FULL_MOON_MAY_31, 5),
      entry(FULL_MOON_MAY_01, 5),
      moodLess(FULL_MOON_APR_02),
    ])

    expect(context.priorInstanceCount).toBe(3)
    expect(context.moodInstanceCount).toBe(2)
    expect(context.moodSide).toBe('above')
    expect(context.eligible).toEqual({ recurrence: true, mood: false })
    expect(breaksMoodUnanimity(context)).toBe(false)
    expect(readMoonRecurrenceContext(JSON.parse(JSON.stringify(context)))).toEqual(context)
  })

  it('Given mood-less pages on ordinary days, should keep their placeholder degree out of the median', () => {
    const context = derive([
      ...fillers(2),
      ...MOOD_LESS_DAYS.map(moodLess),
      entry(FULL_MOON_MAY_31, 3),
      entry(FULL_MOON_MAY_01, 3),
      entry(FULL_MOON_APR_02, 3),
    ])

    expect(context.priorInstanceCount).toBe(3)
    expect(context.medianIntensity).toBe(2)
    expect(context.moodSide).toBe('above')
    expect(context.eligible).toEqual({ recurrence: true, mood: true })
  })

  it('Given three mood-bearing instances that disagree beside a mood-less one, should still read the reversal', () => {
    const context = derive([
      ...fillers(3),
      entry(FULL_MOON_MAY_31, 5),
      entry(FULL_MOON_MAY_01, 5),
      entry(FULL_MOON_APR_02, 1),
      moodLess('2026-01-03T10:00:00Z'),
    ])

    expect(context.moodInstanceCount).toBe(3)
    expect(context.moodSide).toBeNull()
    expect(breaksMoodUnanimity(context)).toBe(true)
  })

  it('Given every instance holds a mood, should write the same context as before, with no mood-instance count', () => {
    const context = derive([
      ...fillers(3),
      entry(FULL_MOON_MAY_31, 5),
      entry(FULL_MOON_MAY_01, 5),
      entry(FULL_MOON_APR_02, 5),
    ])

    expect('moodInstanceCount' in context).toBe(false)
    expect(context).toMatchObject({ priorInstanceCount: 3, medianIntensity: 3, moodSide: 'above' })
    expect(context.eligible).toEqual({ recurrence: true, mood: true })
  })
})

describe('[deriveMoonRecurrence] eclipse suppression', () => {
  it('Given an eclipsed instance in the series, should go silent for that station', () => {
    const context = derive([
      ...fillers(3),
      entry(FULL_MOON_MAY_31, 3),
      entry(FULL_MOON_MAY_01, 3),
      entry(FULL_MOON_APR_02, 3),
      entry(ECLIPSED_FULL_MOON_MAR_03, 3),
    ])

    expect(context.priorInstanceCount).toBe(4)
    expect(context.suppressed.eclipse).toBe(true)
    expect(context.eligible).toEqual({ recurrence: false, mood: false })
  })

  it('Given the same series without the eclipsed instance, should speak', () => {
    const context = derive([
      ...fillers(3),
      entry(FULL_MOON_MAY_31, 3),
      entry(FULL_MOON_MAY_01, 3),
      entry(FULL_MOON_APR_02, 3),
    ])

    expect(context.suppressed.eclipse).toBe(false)
    expect(context.eligible.recurrence).toBe(true)
  })

  it('Given an eclipse the 12-degree naming orb would miss, should suppress at the 18-degree orb', () => {
    const context = derive(
      [entry(NEW_MOON_FEB_28, 3), entry(NEW_MOON_JAN_29, 3), entry(NEW_MOON_DEC_30, 3)],
      {
        now: NOW_UNDER_AN_ECLIPSED_NEW_MOON,
        current: currentNewMoon as NonNullable<typeof currentNewMoon>,
      },
    )

    expect(context.station).toBe('new')
    expect(context.priorInstanceCount).toBe(3)
    expect(context.suppressed.eclipse).toBe(true)
    expect(context.eligible.recurrence).toBe(false)
  })
})

describe('[readMoonRecurrenceContext]', () => {
  it('Given a context it wrote, should read it back unchanged', () => {
    const context = derive([...fillers(3), entry(FULL_MOON_MAY_31, 3), entry(FULL_MOON_MAY_01, 3)])

    expect(readMoonRecurrenceContext(JSON.parse(JSON.stringify(context)))).toEqual(context)
  })

  it('Given anything else, should return null', () => {
    expect(readMoonRecurrenceContext(null)).toBeNull()
    expect(readMoonRecurrenceContext({ schemaKind: 'pattern-audit' })).toBeNull()
    expect(readMoonRecurrenceContext({ schemaKind: 'moon-recurrence' })).toBeNull()
  })
})

describe('[moonRecurrenceWindowKey]', () => {
  it('Given a station instant, should key one row per lunation and never collide across stations', () => {
    expect(moonRecurrenceWindowKey({ station: 'full', instant: '2026-06-29T23:57:41.095Z' })).toBe(
      'full:2026-06-29',
    )
    expect(moonRecurrenceWindowKey({ station: 'new', instant: '2026-06-29T23:57:41.095Z' })).not.toBe(
      'full:2026-06-29',
    )
  })

  it('Given a station, should build a templateId that cannot be matched as a pattern row', () => {
    expect(moonRecurrenceTemplateId('thirdQuarter')).toBe('moon-recurrence-thirdQuarter')
    expect(moonRecurrenceTemplateId('full').startsWith('pattern-')).toBe(false)
  })
})
