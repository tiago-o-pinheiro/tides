import { describe, expect, it, vi } from 'vitest'
import { type EssayTag, type Models } from '@tides/models'
import { type AffectReading } from '../components/affect-map/lib/affect-map.types'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import {
  ESSAY_TIER_ORDER,
  selectEssayCards,
  type SelectEssayCardsInput,
} from './select-essay-cards'

const essay = (id: string, ...tags: EssayTag[]): Models.Essay => ({
  id,
  tags,
  title: `Title ${id}`,
  body: `Opening of ${id}.\n\nMore.`,
})

const THIN: AffectReading['sentence'] = { kind: 'thin', key: 'you.map.line.thin' }
const EVEN: AffectReading['sentence'] = { kind: 'even', key: 'you.map.line.even' }
const leaderOf = (slot: 0 | 1 | 2 | 3 | 4): AffectReading['sentence'] => ({
  kind: 'one',
  key: 'you.map.line.one',
  w1: slot,
})

const WEDNESDAY = new Date(2026, 9, 7, 12)
const FRIDAY_SAME_WEEK = new Date(2026, 9, 9, 21)
const MONDAY_AFTER = new Date(2026, 9, 12, 8)
const LAST_WEEK = new Date(2026, 9, 1, 12).toISOString()
const THIS_WEEK = new Date(2026, 9, 6, 12).toISOString()

const CATALOG = [
  essay('noticing-now', 'general'),
  essay('the-long-evening', 'general'),
  essay('when-heavy', 'mood:sad'),
  essay('when-restless', 'mood:restless'),
  essay('when-the-light-shortens', 'light:shortening'),
  essay('when-the-light-lengthens', 'light:lengthening'),
]

const stateOf = (
  essayId: string,
  moments: { pinnedAt?: string; dismissedAt?: string; releasedAt?: string },
): Models.EssayState => ({
  essayId,
  pinnedAt: moments.pinnedAt ?? null,
  dismissedAt: moments.dismissedAt ?? null,
  releasedAt: moments.releasedAt ?? null,
})

const select = (overrides: Partial<SelectEssayCardsInput> = {}) =>
  selectEssayCards({
    essays: CATALOG,
    states: [],
    affectReading: { sentence: THIN },
    daylightTrend: null,
    userSalt: 17,
    now: WEDNESDAY,
    safetyActive: false,
    ...overrides,
  })

describe('[selectEssayCards]', () => {
  it('Given fewer than five check-ins, should offer one general essay', () => {
    expect(select().plate?.tags).toContain('general')
  })

  it('Given no clear leader, should offer a general essay', () => {
    expect(select({ affectReading: { sentence: EVEN } }).plate?.tags).toContain('general')
  })

  it('Given a leader, should offer an essay tagged with that mood', () => {
    expect(select({ affectReading: { sentence: leaderOf(4) } }).plate?.id).toBe('when-heavy')
    expect(select({ affectReading: { sentence: leaderOf(3) } }).plate?.id).toBe('when-restless')
  })

  it('Given the leader changes, should change the essay with it', () => {
    const before = select({ affectReading: { sentence: leaderOf(4) } }).plate?.id
    const after = select({ affectReading: { sentence: leaderOf(3) } }).plate?.id

    expect(before).not.toBe(after)
  })

  it('Given a leader with no essay of its own, should fall to the light season, then to general', () => {
    const bright = { sentence: leaderOf(0) }

    expect(select({ affectReading: bright, daylightTrend: 'shortening' }).plate?.id).toBe(
      'when-the-light-shortens',
    )
    expect(select({ affectReading: bright, daylightTrend: 'lengthening' }).plate?.id).toBe(
      'when-the-light-lengthens',
    )
    expect(select({ affectReading: bright, daylightTrend: 'flat' }).plate?.tags).toContain(
      'general',
    )
  })

  it('Given the days are shortening, should never offer the lengthening essay', () => {
    const essays = [essay('only-lengthening', 'light:lengthening'), essay('plain', 'general')]

    expect(
      select({ essays, affectReading: { sentence: leaderOf(0) }, daylightTrend: 'shortening' })
        .plate?.id,
    ).toBe('plain')
  })

  it('Given a leader and a light season, should keep the mood essay first', () => {
    expect(
      select({ affectReading: { sentence: leaderOf(4) }, daylightTrend: 'shortening' }).plate?.id,
    ).toBe('when-heavy')
  })

  it('Given the same week, should keep the same essay however often You is opened', () => {
    const first = select({ now: WEDNESDAY }).plate?.id

    expect(select({ now: FRIDAY_SAME_WEEK }).plate?.id).toBe(first)
    expect(select({ now: new Date(2026, 9, 5, 0, 0, 1) }).plate?.id).toBe(first)
    expect(select({ now: new Date(2026, 9, 11, 23, 59) }).plate?.id).toBe(first)
  })

  it('Given the week turns or the reader differs, should let the choice move', () => {
    const weeks = Array.from({ length: 12 }, (_, index) => new Date(2026, 9, 7 + index * 7, 12))
    const chosenAcrossWeeks = new Set(weeks.map((now) => select({ now }).plate?.id))
    const chosenAcrossReaders = new Set(
      Array.from({ length: 12 }, (_, userSalt) => select({ userSalt }).plate?.id),
    )

    expect(chosenAcrossWeeks.size).toBeGreaterThan(1)
    expect(chosenAcrossReaders.size).toBeGreaterThan(1)
  })

  it('Given an essay declined in an earlier week, should never suggest it again', () => {
    const declined = select().plate!.id
    const states = [stateOf(declined, { dismissedAt: LAST_WEEK })]

    for (let week = 0; week < 8; week += 1) {
      const now = new Date(2026, 9, 7 + week * 7, 12)
      expect(select({ states, now }).plate?.id).not.toBe(declined)
    }
  })

  it('Given an essay kept in an earlier week, should show it as kept and not suggest it', () => {
    const kept = select().plate!.id
    const cards = select({ states: [stateOf(kept, { pinnedAt: LAST_WEEK })] })

    expect(cards.kept.map((entry) => entry.id)).toEqual([kept])
    expect(cards.plate?.id).not.toBe(kept)
  })

  it('Given a kept essay that is no longer served, should show nothing for it', () => {
    const cards = select({
      essays: CATALOG.filter((entry) => entry.id !== 'noticing-now'),
      states: [stateOf('noticing-now', { pinnedAt: LAST_WEEK })],
    })

    expect(cards.kept).toEqual([])
  })

  it('Given three kept essays, should show the two oldest and report the shelf as full', () => {
    const cards = select({
      states: [
        stateOf('when-heavy', { pinnedAt: new Date(2026, 8, 20).toISOString() }),
        stateOf('noticing-now', { pinnedAt: new Date(2026, 8, 1).toISOString() }),
        stateOf('when-restless', { pinnedAt: new Date(2026, 8, 10).toISOString() }),
      ],
    })

    expect(cards.kept.map((entry) => entry.id)).toEqual(['noticing-now', 'when-restless'])
    expect(cards.keptFull).toBe(true)
  })

  it('Given one kept essay, should not report the shelf as full', () => {
    expect(
      select({ states: [stateOf('when-heavy', { pinnedAt: LAST_WEEK })] }).keptFull,
    ).toBe(false)
  })

  it('Given the week is spent by keeping the suggestion, should leave the slot empty and not pull another up', () => {
    const suggested = select().plate!.id
    const cards = select({
      states: [stateOf(suggested, { pinnedAt: THIS_WEEK })],
      affectReading: { sentence: leaderOf(4) },
    })

    expect(cards.plate).toBeNull()
    expect(cards.kept.map((entry) => entry.id)).toEqual([suggested])
  })

  it('Given the week is spent by declining, should leave the slot empty until the week turns', () => {
    const suggested = select().plate!.id
    const states = [stateOf(suggested, { dismissedAt: THIS_WEEK })]

    expect(select({ states }).plate).toBeNull()
    expect(select({ states, now: FRIDAY_SAME_WEEK }).plate).toBeNull()
    expect(select({ states, now: MONDAY_AFTER }).plate?.id).not.toBe(suggested)
    expect(select({ states, now: MONDAY_AFTER }).plate).not.toBeNull()
  })

  it('Given the suggestion was kept and then released, should return the same essay to the plate', () => {
    const suggested = select().plate!.id

    expect(select({ states: [stateOf(suggested, {})] }).plate?.id).toBe(suggested)
  })

  it('Given an older keep released this week, should not let it become the suggestion', () => {
    const reading = { sentence: leaderOf(4) }
    const released = stateOf('when-heavy', { releasedAt: THIS_WEEK })

    expect(select({ affectReading: reading }).plate?.id).toBe('when-heavy')
    expect(select({ affectReading: reading, states: [released] }).plate?.id).not.toBe(
      'when-heavy',
    )
  })

  it('Given a keep released in an earlier week, should let it rejoin the pool', () => {
    const reading = { sentence: leaderOf(4) }
    const released = stateOf('when-heavy', { releasedAt: LAST_WEEK })

    expect(select({ affectReading: reading, states: [released] }).plate?.id).toBe('when-heavy')
  })

  it('Given a release at the very first moment of the week, should count it as this week’s', () => {
    const monday = new Date(2026, 9, 5, 0, 0, 0, 0)
    const reading = { sentence: leaderOf(4) }
    const released = stateOf('when-heavy', { releasedAt: monday.toISOString() })

    expect(select({ affectReading: reading, states: [released] }).plate?.id).not.toBe(
      'when-heavy',
    )
  })

  it('Given a keep made at the very first moment of the week, should count it as spending the week', () => {
    const monday = new Date(2026, 9, 5, 0, 0, 0, 0)
    const suggested = select().plate!.id

    expect(
      select({ states: [stateOf(suggested, { pinnedAt: monday.toISOString() })] }).plate,
    ).toBeNull()
  })

  it('Given an older keep released and kept again this week, should not empty the unrelated suggestion', () => {
    const cards = select({
      states: [stateOf('when-heavy', { pinnedAt: THIS_WEEK, releasedAt: THIS_WEEK })],
    })

    expect(cards.plate).not.toBeNull()
    expect(cards.kept.map((entry) => entry.id)).toEqual(['when-heavy'])
  })

  it('Given an older keep released and then declined this week, should not empty the unrelated suggestion', () => {
    expect(
      select({ states: [stateOf('when-heavy', { dismissedAt: THIS_WEEK, releasedAt: THIS_WEEK })] })
        .plate,
    ).not.toBeNull()
  })

  it('Given an act on an essay no longer served, should not spend the week', () => {
    const cards = select({
      essays: CATALOG.filter((entry) => entry.id !== 'when-heavy'),
      states: [stateOf('when-heavy', { dismissedAt: THIS_WEEK })],
    })

    expect(cards.plate).not.toBeNull()
  })

  it('Given no leader and a shortening season, should offer general before the light essay', () => {
    expect(select({ daylightTrend: 'shortening' }).plate?.tags).toContain('general')
    expect(
      select({
        essays: [essay('light-only', 'light:shortening')],
        daylightTrend: 'shortening',
      }).plate?.id,
    ).toBe('light-only')
  })

  it('Given the tier order is one constant, should read mood, light, general with a leader and general, light without', () => {
    expect(ESSAY_TIER_ORDER).toEqual({
      withLeader: ['mood', 'light', 'general'],
      withoutLeader: ['general', 'light'],
    })
  })

  it('Given exactly two kept essays, should report the shelf as full', () => {
    const cards = select({
      states: [
        stateOf('when-heavy', { pinnedAt: LAST_WEEK }),
        stateOf('noticing-now', { pinnedAt: LAST_WEEK }),
      ],
    })

    expect(cards.kept).toHaveLength(2)
    expect(cards.keptFull).toBe(true)
  })

  it('Given a safety flag is active, should withhold the plate and keep the kept essays', () => {
    const cards = select({
      safetyActive: true,
      states: [stateOf('when-heavy', { pinnedAt: LAST_WEEK })],
    })

    expect(cards.plate).toBeNull()
    expect(cards.kept.map((entry) => entry.id)).toEqual(['when-heavy'])
  })

  it('Given no essay is served, should offer and keep nothing', () => {
    expect(select({ essays: [] })).toEqual({ plate: null, kept: [], keptFull: false })
  })

  it('Given every general essay is declined and none else matches, should offer nothing', () => {
    const states = [
      stateOf('noticing-now', { dismissedAt: LAST_WEEK }),
      stateOf('the-long-evening', { dismissedAt: LAST_WEEK }),
    ]

    expect(select({ states }).plate).toBeNull()
  })
})
