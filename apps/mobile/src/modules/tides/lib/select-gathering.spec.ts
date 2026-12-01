import { describe, expect, it } from 'vitest'
import { dictionaries, SUPPORTED_LOCALES, translate, type SupportedLocale } from '@tides/translations'
import { weekdayLongKey } from '../hooks/journey-date'
import {
  deriveGatheringFacts,
  type GatheringEntry,
  selectGathering,
} from './select-gathering'

const DAY_MS = 86_400_000

const localNoon = (year: number, month: number, day: number): Date =>
  new Date(year, month, day, 12, 0, 0, 0)

const daysAgoDate = (now: Date, days: number): Date => new Date(now.getTime() - days * DAY_MS)

let entrySequence = 0
const nextEntryId = (): string => `entry-${++entrySequence}`

const buildEntry = (
  capturedAt: Date,
  moodSlot: number | null,
  moonPhase: { phase: string } | null = null,
): GatheringEntry => ({
  id: nextEntryId(),
  capturedAt: capturedAt.toISOString(),
  intensity: 3,
  moodSlot,
  weather: null,
  moonPhase,
})

const select = (
  entries: readonly GatheringEntry[],
  now: Date,
  isPremium: boolean,
  astrologyEnabled = true,
) =>
  selectGathering({
    facts: deriveGatheringFacts(entries),
    entries,
    now,
    isPremium,
    astrologyEnabled,
  })

describe('[selectGathering] entry-count state families', () => {
  const now = localNoon(2026, 5, 1)

  it('Given zero entries, should select the presence lane zero family with the current moon sign', () => {
    const result = select([], now, false)
    expect(result?.lane).toBe('presence')
    expect(result?.key).toMatch(/^notice\.gathering\.presence\.zero\.v[12]$/)
    expect(result?.vars.sign).toMatch(/^astro\.sign\./)
    expect(result?.vars.count).toBeUndefined()
  })

  it('Given one entry, should select the presence lane one family with the current moon sign', () => {
    const entries = [buildEntry(now, 2)]
    const result = select(entries, now, false)
    expect(result?.lane).toBe('presence')
    expect(result?.key).toMatch(/^notice\.gathering\.presence\.one\.v[12]$/)
    expect(result?.vars.sign).toMatch(/^astro\.sign\./)
  })

  it('Given 2-4 entries, should select the early family with a count word, no sky clause', () => {
    for (const count of [2, 3, 4]) {
      const entries = Array.from({ length: count }, (_, i) => buildEntry(daysAgoDate(now, i), 2))
      const result = select(entries, now, false)
      expect(result?.key).toMatch(/^notice\.gathering\.presence\.early\.v[123]$/)
      expect(result?.vars.count).toBe(`notice.gathering.count.${count}`)
      expect(result?.vars.signs).toBeUndefined()
    }
  })

  it('Given 5+ entries, should select a held-family variant (or its presence-only fallback)', () => {
    const entries = Array.from({ length: 5 }, (_, i) => buildEntry(daysAgoDate(now, i), 2))
    const result = select(entries, now, false)
    expect(result?.key).toMatch(/^notice\.gathering\.presence\.(held\.\w+\.v1|early\.v[123])$/)
    expect(result?.vars.count).toBe('notice.gathering.count.5')
  })
})

describe('[selectGathering] held.signs eligibility', () => {
  it('Given a 4-day-old first entry (real moon sampling clears 3 signs), should select held.signs', () => {
    const firstEntry = localNoon(2026, 5, 1)
    const now = localNoon(2026, 5, 5)
    const entries = [
      buildEntry(firstEntry, 2),
      buildEntry(daysAgoDate(now, 3), 2),
      buildEntry(daysAgoDate(now, 2), 2),
      buildEntry(daysAgoDate(now, 1), 2),
      buildEntry(now, 2),
    ]
    const result = select(entries, now, false)
    expect(result?.key).toBe('notice.gathering.presence.held.signs.v1')
    expect(result?.vars.signs).toBe('notice.gathering.signs.3')
    expect(result?.vars.count).toBe('notice.gathering.count.5')
  })

  it('Given a 3-day-old first entry (too short to clear 3 signs), should never select held.signs', () => {
    const firstEntry = localNoon(2026, 5, 1)
    const now = localNoon(2026, 5, 4)
    const entries = [
      buildEntry(firstEntry, 2),
      buildEntry(daysAgoDate(now, 2), 2),
      buildEntry(daysAgoDate(now, 1), 2),
      buildEntry(now, 2),
      buildEntry(now, 2),
    ]
    const result = select(entries, now, false)
    expect(result?.key).not.toBe('notice.gathering.presence.held.signs.v1')
  })
})

describe('[selectGathering] held.moons / held.around eligibility', () => {
  it('Given a 40-day-old first entry and a rotation start landing on moons, should select held.moons', () => {
    const now = localNoon(2026, 0, 4)
    const firstEntry = daysAgoDate(now, 40)
    const entries = [
      buildEntry(firstEntry, 2),
      buildEntry(daysAgoDate(now, 3), 2),
      buildEntry(daysAgoDate(now, 2), 2),
      buildEntry(daysAgoDate(now, 1), 2),
      buildEntry(now, 2),
    ]
    const result = select(entries, now, false)
    expect(result?.key).toBe('notice.gathering.presence.held.moons.v1')
    expect(result?.vars.moons).toBe('notice.gathering.moons.1')
  })

  it('Given a 40-day-old first entry and a rotation start landing on around, should select held.around', () => {
    const now = localNoon(2026, 0, 1)
    const firstEntry = daysAgoDate(now, 40)
    const entries = [
      buildEntry(firstEntry, 2),
      buildEntry(daysAgoDate(now, 3), 2),
      buildEntry(daysAgoDate(now, 2), 2),
      buildEntry(daysAgoDate(now, 1), 2),
      buildEntry(now, 2),
    ]
    const result = select(entries, now, false)
    expect(result?.key).toBe('notice.gathering.presence.held.around.v1')
  })

  it('Given a full circuit has not passed, should never select held.moons or held.around', () => {
    const now = localNoon(2026, 5, 5)
    const firstEntry = localNoon(2026, 5, 1)
    const entries = [
      buildEntry(firstEntry, 2),
      buildEntry(daysAgoDate(now, 3), 2),
      buildEntry(daysAgoDate(now, 2), 2),
      buildEntry(daysAgoDate(now, 1), 2),
      buildEntry(now, 2),
    ]
    const result = select(entries, now, false)
    expect(result?.key).not.toBe('notice.gathering.presence.held.moons.v1')
    expect(result?.key).not.toBe('notice.gathering.presence.held.around.v1')
  })
})

describe('[selectGathering] held.witness eligibility', () => {
  const now = localNoon(2026, 5, 1)

  it('Given entries spanning two distinct phase buckets on the same short-span day, should select held.witness', () => {
    const entries = [
      buildEntry(now, 2, { phase: 'new' }),
      buildEntry(now, 2, { phase: 'full' }),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
    ]
    const result = select(entries, now, false)
    expect(result?.key).toBe('notice.gathering.presence.held.witness.v1')
    expect(result?.vars.phasePair).toBe('notice.gathering.phasepair.full-dark')
  })

  it('Given entries with no moon-phase data at all (missing per-entry sky data), should never select held.witness', () => {
    const entries = [
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
    ]
    const result = select(entries, now, false)
    expect(result?.key).not.toBe('notice.gathering.presence.held.witness.v1')
  })

  it('Given only one distinct phase bucket among entries, should never select held.witness', () => {
    const entries = [
      buildEntry(now, 2, { phase: 'new' }),
      buildEntry(now, 2, { phase: 'new' }),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
    ]
    const result = select(entries, now, false)
    expect(result?.key).not.toBe('notice.gathering.presence.held.witness.v1')
  })

  it('Given an unrecognized phase string (defensive data), should silently exclude it rather than fabricate a bucket', () => {
    const entries = [
      buildEntry(now, 2, { phase: 'not-a-real-phase' }),
      buildEntry(now, 2, { phase: 'full' }),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
    ]
    const result = select(entries, now, false)
    expect(result?.key).not.toBe('notice.gathering.presence.held.witness.v1')
  })

  it('Given gibbous entries alongside a full entry, should exclude gibbous so no distinct pair forms', () => {
    const entries = [
      buildEntry(now, 2, { phase: 'waxingGibbous' }),
      buildEntry(now, 2, { phase: 'waningGibbous' }),
      buildEntry(now, 2, { phase: 'full' }),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
    ]
    const result = select(entries, now, false)
    expect(result?.key).not.toBe('notice.gathering.presence.held.witness.v1')
  })

  it('Given a thin entry paired only with a gibbous entry, should exclude gibbous and never claim two buckets', () => {
    const entries = [
      buildEntry(now, 2, { phase: 'waxingCrescent' }),
      buildEntry(now, 2, { phase: 'waxingGibbous' }),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
    ]
    const result = select(entries, now, false)
    expect(result?.key).not.toBe('notice.gathering.presence.held.witness.v1')
  })
})

describe('[deriveGatheringFacts] gibbous exclusion', () => {
  const now = localNoon(2026, 5, 1)

  it('Given gibbous phases, should not count them as phase buckets', () => {
    const facts = deriveGatheringFacts([
      buildEntry(now, 2, { phase: 'waxingGibbous' }),
      buildEntry(now, 2, { phase: 'waningGibbous' }),
    ])
    expect(facts.phaseBuckets).toEqual([])
  })

  it('Given non-gibbous phases, should bucket them (new→dark, crescent→thin, quarter→half, full→full)', () => {
    const facts = deriveGatheringFacts([
      buildEntry(now, 2, { phase: 'new' }),
      buildEntry(now, 2, { phase: 'waxingCrescent' }),
      buildEntry(now, 2, { phase: 'firstQuarter' }),
      buildEntry(now, 2, { phase: 'full' }),
    ])
    expect([...facts.phaseBuckets].sort()).toEqual(['dark', 'full', 'half', 'thin'])
  })
})

describe('[selectGathering] held-family fallback when no variant is eligible', () => {
  it('Given a same-day span with no sky facts available, should fall back to a presence-only (early-style) line', () => {
    const now = localNoon(2026, 5, 1)
    const entries = [
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
      buildEntry(now, 2, null),
    ]
    const result = select(entries, now, false)
    expect(result?.key).toMatch(/^notice\.gathering\.presence\.early\.v[123]$/)
    expect(result?.vars.count).toBe('notice.gathering.count.5')
  })
})

describe('[selectGathering] rotation determinism', () => {
  it('Given the same input twice, should return the same result both times', () => {
    const now = localNoon(2026, 5, 1)
    const entries = [buildEntry(now, 2)]
    const first = select(entries, now, false)
    const second = select(entries, now, false)
    expect(first).toEqual(second)
  })

  it('Given two different times on the same local day, should return the same result (same-day stability)', () => {
    const morning = new Date(2026, 5, 1, 6, 0, 0, 0)
    const evening = new Date(2026, 5, 1, 22, 0, 0, 0)
    const entries = [
      buildEntry(daysAgoDate(morning, 1), 2),
      buildEntry(daysAgoDate(morning, 0), 2),
    ]
    const morningResult = select(entries, morning, false)
    const eveningResult = select(entries, evening, false)
    expect(morningResult).toEqual(eveningResult)
  })

  it('Given a check-in that changes entry count on the same day, should be free to shift the variant', () => {
    const now = localNoon(2026, 5, 1)
    const beforeEntries = [buildEntry(now, 2), buildEntry(now, 2)]
    const afterEntries = [...beforeEntries, buildEntry(now, 2)]
    const before = select(beforeEntries, now, false)
    const after = select(afterEntries, now, false)
    expect(before?.key).not.toBe(after?.key)
  })
})

describe('[selectGathering] free-noticing lane', () => {
  it('Given lane parity favors noticing and a clear heaviest day exists, a free user should get the noticing lane', () => {
    const now = localNoon(2026, 5, 2)
    const heaviestAt = daysAgoDate(now, 1)
    const entries = [
      buildEntry(heaviestAt, 4),
      buildEntry(daysAgoDate(now, 2), 1),
      buildEntry(daysAgoDate(now, 3), 1),
      buildEntry(daysAgoDate(now, 4), 1),
      buildEntry(daysAgoDate(now, 5), 1),
    ]
    const result = select(entries, now, false)
    expect(result?.lane).toBe('noticing')
    expect(result?.key).toBe('notice.gathering.noticing.heaviest-day.v1')
    expect(result?.vars.weekday).toBe(weekdayLongKey(heaviestAt.getDay()))
  })

  it('Given today is the 30-day heaviest, should return the today key with no weekday var', () => {
    const now = localNoon(2026, 5, 2)
    const entries = [
      buildEntry(now, 4),
      buildEntry(daysAgoDate(now, 2), 1),
      buildEntry(daysAgoDate(now, 3), 1),
      buildEntry(daysAgoDate(now, 4), 1),
      buildEntry(daysAgoDate(now, 5), 1),
    ]
    const result = select(entries, now, false)
    expect(result?.lane).toBe('noticing')
    expect(result?.key).toBe('notice.gathering.noticing.heaviest-today.v1')
    expect(result?.vars).toEqual({})
  })

  it('Given today is the 30-day lightest, should return the lightest-today key with no weekday var', () => {
    const now = localNoon(2026, 5, 2)
    const entries = [
      buildEntry(now, 0),
      buildEntry(daysAgoDate(now, 2), 2),
      buildEntry(daysAgoDate(now, 3), 2),
      buildEntry(daysAgoDate(now, 4), 2),
      buildEntry(daysAgoDate(now, 5), 2),
    ]
    const result = select(entries, now, false)
    expect(result?.key).toBe('notice.gathering.noticing.lightest-today.v1')
    expect(result?.vars).toEqual({})
  })

  it('Given the lightest was earlier, should keep the lightest-day key with its weekday', () => {
    const now = localNoon(2026, 5, 2)
    const lightestAt = daysAgoDate(now, 2)
    const entries = [
      buildEntry(now, 2),
      buildEntry(lightestAt, 0),
      buildEntry(daysAgoDate(now, 3), 2),
      buildEntry(daysAgoDate(now, 4), 2),
      buildEntry(daysAgoDate(now, 5), 2),
    ]
    const result = select(entries, now, false)
    expect(result?.key).toBe('notice.gathering.noticing.lightest-day.v1')
    expect(result?.vars.weekday).toBe(weekdayLongKey(lightestAt.getDay()))
  })

  it('Given the heaviest was yesterday evening and now is just after local midnight, should use the weekday key', () => {
    const now = new Date(2026, 5, 2, 0, 5, 0, 0)
    const yesterdayEvening = new Date(2026, 5, 1, 22, 30, 0, 0)
    const entries = [
      buildEntry(yesterdayEvening, 4),
      buildEntry(daysAgoDate(now, 2), 1),
      buildEntry(daysAgoDate(now, 3), 1),
      buildEntry(daysAgoDate(now, 4), 1),
      buildEntry(daysAgoDate(now, 5), 1),
    ]
    const result = select(entries, now, false)
    expect(result?.key).toBe('notice.gathering.noticing.heaviest-day.v1')
    expect(result?.vars.weekday).toBe(weekdayLongKey(yesterdayEvening.getDay()))
  })

  it('Given the week statement holds the slot above it, should keep to the presence lane so two weekday sentences never assemble a correlation', () => {
    const now = localNoon(2026, 5, 2)
    const entries = [
      buildEntry(now, 4),
      buildEntry(daysAgoDate(now, 2), 1),
      buildEntry(daysAgoDate(now, 3), 1),
      buildEntry(daysAgoDate(now, 4), 1),
      buildEntry(daysAgoDate(now, 5), 1),
    ]

    const result = selectGathering({
      facts: deriveGatheringFacts(entries),
      entries,
      now,
      isPremium: false,
      astrologyEnabled: true,
      suppressNoticingLane: true,
    })

    expect(result?.lane).toBe('presence')
  })

  it('Given the same eligible noticing scenario, a premium user should still get the presence lane only', () => {
    const now = localNoon(2026, 5, 1)
    const entries = [
      buildEntry(now, 4),
      buildEntry(daysAgoDate(now, 2), 1),
      buildEntry(daysAgoDate(now, 3), 1),
      buildEntry(daysAgoDate(now, 4), 1),
      buildEntry(daysAgoDate(now, 5), 1),
    ]
    const result = select(entries, now, true)
    expect(result?.lane).toBe('presence')
  })

  it('Given a tied heaviest and tied lightest day, should fall back to the presence lane (no clear extreme)', () => {
    const now = localNoon(2026, 5, 1)
    const entries = [
      buildEntry(now, 4),
      buildEntry(daysAgoDate(now, 1), 4),
      buildEntry(daysAgoDate(now, 2), 2),
      buildEntry(daysAgoDate(now, 3), 2),
      buildEntry(daysAgoDate(now, 4), 2),
    ]
    const result = select(entries, now, false)
    expect(result?.lane).toBe('presence')
  })

  it('Given fewer than five entries in the 30-day window, should never select the noticing lane', () => {
    const now = localNoon(2026, 5, 10)
    const entries = [buildEntry(now, 4), buildEntry(daysAgoDate(now, 1), 1)]
    const result = select(entries, now, false)
    expect(result?.lane).toBe('presence')
  })

  it('Given the newest entry is older than a week, should never select the noticing lane', () => {
    const now = localNoon(2026, 5, 10)
    const entries = [
      buildEntry(daysAgoDate(now, 10), 4),
      buildEntry(daysAgoDate(now, 12), 1),
      buildEntry(daysAgoDate(now, 14), 1),
      buildEntry(daysAgoDate(now, 16), 1),
      buildEntry(daysAgoDate(now, 18), 1),
    ]
    const result = select(entries, now, false)
    expect(result?.lane).toBe('presence')
  })
})

describe('[selectGathering] no rendered string contains a digit', () => {
  const scenarios: { entries: GatheringEntry[]; now: Date; isPremium: boolean }[] = []
  const baseline = localNoon(2026, 5, 15)
  for (let count = 0; count <= 25; count += 1) {
    scenarios.push({
      entries: Array.from({ length: count }, (_, i) => buildEntry(daysAgoDate(baseline, i), (i % 5) as number)),
      now: baseline,
      isPremium: count % 2 === 0,
    })
  }
  scenarios.push({
    entries: [
      buildEntry(daysAgoDate(baseline, 40), 2),
      ...Array.from({ length: 6 }, (_, i) => buildEntry(daysAgoDate(baseline, i), 2)),
    ],
    now: baseline,
    isPremium: false,
  })

  it('Given every reachable state across entry counts, no locale should ever render a digit', () => {
    for (const scenario of scenarios) {
      const result = select(scenario.entries, scenario.now, scenario.isPremium)
      if (result === null) continue
      for (const locale of SUPPORTED_LOCALES) {
        const replace = Object.fromEntries(
          Object.entries(result.vars).map(([name, key]) => [
            name,
            translate({ id: key, replace: {} }, locale),
          ]),
        )
        const rendered = translate({ id: result.key, replace }, locale)
        expect(rendered).not.toMatch(/\d/)
      }
    }
  })

  it('Given the entire notice.gathering.* word-table and sentence catalog, no locale entry should contain a digit', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const dictionary = dictionaries[locale as SupportedLocale]
      for (const [key, value] of Object.entries(dictionary)) {
        if (!key.startsWith('notice.gathering.')) continue
        expect(value).not.toMatch(/\d/)
      }
    }
  })
})

describe('[selectGathering] golden per-locale template + word-table pairing', () => {
  const EXPECTED: Record<SupportedLocale, string> = {
    en: 'You have three entries, across three moon signs.',
    es: 'Has guardado tres noches. Desde entonces, la Luna ha pasado por tres signos.',
    'pt-br': 'Esse lugar guarda três noites; a lua já cruzou três signos com você.',
  }

  it('Given held.signs with count=3 and signs=3, each locale should render its own true sentence', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const rendered = translate(
        {
          id: 'notice.gathering.presence.held.signs.v1',
          replace: {
            count: translate({ id: 'notice.gathering.count.3', replace: {} }, locale),
            signs: translate({ id: 'notice.gathering.signs.3', replace: {} }, locale),
          },
        },
        locale,
      )
      expect(rendered).toBe(EXPECTED[locale])
    }
  })

  const EXPECTED_EARLY_TWO: Record<SupportedLocale, string> = {
    en: 'You have saved two evenings.',
    es: 'Tienes entradas de dos noches.',
    'pt-br': 'Este espaço já reúne duas noites.',
  }

  it('Given early.v2 with count=2, each locale should render a count word agreeing with its own counted noun', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const rendered = translate(
        {
          id: 'notice.gathering.presence.early.v2',
          replace: {
            count: translate({ id: 'notice.gathering.count.2', replace: {} }, locale),
          },
        },
        locale,
      )
      expect(rendered).toBe(EXPECTED_EARLY_TWO[locale])
    }
  })

  const EXPECTED_HELD_AROUND_THIRTY: Record<SupportedLocale, string> = {
    en: 'The moon has completed a cycle since you began. You have around thirty entries.',
    es: 'Desde que empezaste a escribir, la Luna ha completado un ciclo. Has guardado unas treinta noches.',
    'pt-br':
      'Um ciclo lunar se completou desde seu primeiro registro. Você já guardou umas trinta noites.',
  }

  it('Given held.around.v1 with the around-thirty word, each locale should render a count word agreeing with its own counted noun', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const rendered = translate(
        {
          id: 'notice.gathering.presence.held.around.v1',
          replace: {
            count: translate({ id: 'notice.gathering.count.around.30', replace: {} }, locale),
          },
        },
        locale,
      )
      expect(rendered).toBe(EXPECTED_HELD_AROUND_THIRTY[locale])
    }
  })
})

describe('[selectGathering] astrologyEnabled = false (layer off)', () => {
  const now = localNoon(2026, 5, 1)

  it('Given zero entries, should select a sign-free core key with no sign var', () => {
    const result = select([], now, false, false)
    expect(result?.lane).toBe('presence')
    expect(result?.key).toMatch(/^notice\.gathering\.presence\.zero\.core\.v[12]$/)
    expect(result?.vars.sign).toBeUndefined()
  })

  it('Given one entry, should select a sign-free core key with no sign var', () => {
    const entries = [buildEntry(now, 2)]
    const result = select(entries, now, false, false)
    expect(result?.lane).toBe('presence')
    expect(result?.key).toMatch(/^notice\.gathering\.presence\.one\.core\.v[12]$/)
    expect(result?.vars.sign).toBeUndefined()
  })

  it('Given a fixture that would clear the held.signs eligibility bar on-path, should never select held.signs when the layer is off', () => {
    const firstEntry = localNoon(2026, 5, 1)
    const heldNow = localNoon(2026, 5, 5)
    const entries = [
      buildEntry(firstEntry, 2),
      buildEntry(daysAgoDate(heldNow, 3), 2),
      buildEntry(daysAgoDate(heldNow, 2), 2),
      buildEntry(daysAgoDate(heldNow, 1), 2),
      buildEntry(heldNow, 2),
    ]
    const on = select(entries, heldNow, false, true)
    expect(on?.key).toBe('notice.gathering.presence.held.signs.v1')

    const off = select(entries, heldNow, false, false)
    expect(off?.key).not.toBe('notice.gathering.presence.held.signs.v1')
    expect(off?.key).toMatch(/^notice\.gathering\.presence\.(held\.(moons|around|witness)\.v1|early\.v[123])$/)
    expect(off?.vars.signs).toBeUndefined()
  })

  it('Given astrologyEnabled omitted, should default to true and preserve on-path sign behaviour', () => {
    const withDefault = select([], now, false)
    const explicitlyOn = select([], now, false, true)
    expect(withDefault?.key).toBe(explicitlyOn?.key)
    expect(withDefault?.vars.sign).toBe(explicitlyOn?.vars.sign)
  })
})
