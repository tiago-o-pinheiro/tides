import { affectMap } from '@tides/styleguide'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (t: number) => t,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (t: number) => t,
    cubic: (t: number) => t,
  },
}))

import { type AffectEntryRow, type MoodSlot } from './affect-map.types'
import { readAffectFrequency } from './read-affect-frequency'

const { recentEntries } = affectMap

const DAY_MS = 24 * 60 * 60 * 1000
const ORIGIN = Date.parse('2026-01-01T20:00:00.000Z')

const row = (index: number, slot: MoodSlot | null): AffectEntryRow => ({
  id: `entry-${index}`,
  capturedAt: new Date(ORIGIN + index * DAY_MS).toISOString(),
  intensity: 3,
  moodSlot: slot,
})

const fromSlots = (slots: readonly (MoodSlot | null)[]): AffectEntryRow[] =>
  slots.map((slot, index) => row(index, slot))

const repeat = (slot: MoodSlot | null, count: number): (MoodSlot | null)[] =>
  Array.from({ length: count }, () => slot)

describe('[readAffectFrequency] thin and empty', () => {
  it('Given no entries, should say the map is waiting rather than fall silent', () => {
    const reading = readAffectFrequency([])
    expect(reading.sentence).toEqual({ kind: 'zero', key: 'you.map.zero.primary' })
    expect(reading.a11yKey).toBe('you.map.a11y.zero')
    expect(reading.labelStates).toEqual([
      'receded',
      'receded',
      'receded',
      'receded',
      'receded',
    ])
  })

  it('Given the first entry, should read that one day rather than a gathering', () => {
    const reading = readAffectFrequency(fromSlots([2]))
    expect(reading.sentence).toEqual({ kind: 'first', key: 'you.map.line.first' })
    expect(reading.a11yKey).toBe('you.map.a11y.thin')
    expect(reading.labelStates.every((state) => state === 'receded')).toBe(true)
  })

  it('Given a first entry that carries no mood, should not claim one landed', () => {
    const reading = readAffectFrequency(fromSlots([null]))
    expect(reading.sentence).toEqual({ kind: 'thin', key: 'you.map.line.thin' })
    expect(reading.a11yKey).toBe('you.map.a11y.thin')
  })

  it('Given two to four entries, should describe rather than claim a frequency', () => {
    const reading = readAffectFrequency(fromSlots(repeat(2, 4)))
    expect(reading.sentence).toEqual({ kind: 'thin', key: 'you.map.line.thin' })
    expect(reading.a11yKey).toBe('you.map.a11y.thin')
    expect(reading.labelStates.every((state) => state === 'receded')).toBe(true)
  })

  it('Given entries that carry no mood at all, should claim nothing', () => {
    const reading = readAffectFrequency(fromSlots(repeat(null, 9)))
    expect(reading.sentence).toEqual({ kind: 'thin', key: 'you.map.line.thin' })
    expect(reading.labelStates.every((state) => state === 'receded')).toBe(true)
  })
})

describe('[readAffectFrequency] the second clause guard', () => {
  it('Given twenty-eight okay days and one sad day, should never say "Often sad"', () => {
    const reading = readAffectFrequency(fromSlots([...repeat(2, 28), 4]))
    expect(reading.sentence).toEqual({ kind: 'one', key: 'you.map.line.one', w1: 2 })
    expect(reading.labelStates[4]).toBe('receded')
    expect(reading.labelStates[2]).toBe('lit')
  })

  it('Given a runner-up under three days, should hold the second clause back', () => {
    const reading = readAffectFrequency(fromSlots([...repeat(2, 18), ...repeat(4, 2)]))
    expect(reading.sentence.kind).toBe('one')
  })

  it('Given a runner-up under fifteen per cent, should hold the second clause back', () => {
    const reading = readAffectFrequency(fromSlots([...repeat(2, 27), ...repeat(4, 3)]))
    expect(reading.sentence.kind).toBe('one')
  })

  it('Given a runner-up that clears both floors, should earn the second clause', () => {
    const reading = readAffectFrequency(fromSlots([...repeat(2, 20), ...repeat(4, 5)]))
    expect(reading.sentence).toEqual({ kind: 'two', key: 'you.map.line.two', w1: 2, w2: 4 })
    expect(reading.labelStates[2]).toBe('lit')
    expect(reading.labelStates[4]).toBe('second')
    expect(reading.labelStates[0]).toBe('receded')
  })
})

describe('[readAffectFrequency] the leader count floor', () => {
  it('Given five kept days of which only two carry a mood, should not name a leader from two', () => {
    const reading = readAffectFrequency(fromSlots([...repeat(null, 3), ...repeat(2, 2)]))
    expect(reading.sentence).toEqual({ kind: 'thin', key: 'you.map.line.thin' })
    expect(reading.a11yKey).toBe('you.map.a11y')
    expect(reading.labelStates.every((state) => state === 'receded')).toBe(true)
  })

  it('Given a leader under three days, should fall to the thin line rather than the even one', () => {
    const reading = readAffectFrequency(fromSlots([...repeat(null, 20), 0, 1, 2, 3]))
    expect(reading.sentence.kind).toBe('thin')
  })

  it('Given a leader of exactly three days, should name it', () => {
    const reading = readAffectFrequency(fromSlots([...repeat(null, 10), ...repeat(2, 3)]))
    expect(reading.sentence).toEqual({ kind: 'one', key: 'you.map.line.one', w1: 2 })
    expect(reading.labelStates[2]).toBe('lit')
  })
})

describe('[readAffectFrequency] no invented leader', () => {
  it('Given a genuinely even five-way spread, should name no word', () => {
    const spread = Array.from({ length: 30 }, (_, index) => (index % 5) as MoodSlot)
    const reading = readAffectFrequency(fromSlots(spread))
    expect(reading.sentence).toEqual({ kind: 'even', key: 'you.map.line.even' })
    expect(reading.labelStates.every((state) => state === 'receded')).toBe(true)
  })

  it('Given a leader just under thirty per cent, should still name no word', () => {
    const slots: MoodSlot[] = [
      ...Array.from({ length: 8 }, () => 2 as MoodSlot),
      ...Array.from({ length: 7 }, () => 4 as MoodSlot),
      ...Array.from({ length: 7 }, () => 1 as MoodSlot),
      ...Array.from({ length: 5 }, () => 0 as MoodSlot),
      ...Array.from({ length: 3 }, () => 3 as MoodSlot),
    ]
    expect(readAffectFrequency(fromSlots(slots)).sentence.kind).toBe('even')
  })

  it('Given a leader at exactly thirty per cent, should name it', () => {
    const slots: MoodSlot[] = [
      ...Array.from({ length: 9 }, () => 2 as MoodSlot),
      ...Array.from({ length: 7 }, () => 4 as MoodSlot),
      ...Array.from({ length: 7 }, () => 1 as MoodSlot),
      ...Array.from({ length: 4 }, () => 0 as MoodSlot),
      ...Array.from({ length: 3 }, () => 3 as MoodSlot),
    ]
    const reading = readAffectFrequency(fromSlots(slots))
    expect(reading.sentence.kind).toBe('two')
    expect(reading.labelStates[2]).toBe('lit')
  })
})

describe('[readAffectFrequency] the window', () => {
  it('Given more entries than the window, should count only the most recent ones', () => {
    const reading = readAffectFrequency(
      fromSlots([...repeat(0, 200), ...repeat(4, recentEntries)]),
    )
    expect(reading.sentence).toEqual({ kind: 'one', key: 'you.map.line.one', w1: 4 })
  })

  it('Given unplaced entries inside the window, should not let them dilute the count', () => {
    const reading = readAffectFrequency(fromSlots([...repeat(null, 40), ...repeat(2, 10)]))
    expect(reading.sentence).toEqual({ kind: 'one', key: 'you.map.line.one', w1: 2 })
  })

  it('Given a shuffled archive, should read the same window', () => {
    const rows = fromSlots([...repeat(0, 40), ...repeat(4, recentEntries)])
    const shuffled = [...rows].reverse()
    expect(readAffectFrequency(shuffled)).toEqual(readAffectFrequency(rows))
  })
})

describe('[readAffectFrequency] ties', () => {
  it('Given two moods tied on count, should settle deterministically on the more recent one', () => {
    const reading = readAffectFrequency(fromSlots([...repeat(1, 15), ...repeat(3, 15)]))
    expect(reading.sentence).toEqual({ kind: 'two', key: 'you.map.line.two', w1: 3, w2: 1 })
    expect(readAffectFrequency(fromSlots([...repeat(3, 15), ...repeat(1, 15)])).sentence).toEqual({
      kind: 'two',
      key: 'you.map.line.two',
      w1: 1,
      w2: 3,
    })
  })
})

describe('[readAffectFrequency] the bans', () => {
  it('Given any archive, should never carry a count, a share or a direction of travel', () => {
    const readings = [
      readAffectFrequency([]),
      readAffectFrequency(fromSlots(repeat(2, 3))),
      readAffectFrequency(fromSlots([...repeat(2, 20), ...repeat(4, 10)])),
      readAffectFrequency(fromSlots(Array.from({ length: 30 }, (_, i) => (i % 5) as MoodSlot))),
    ]
    readings.forEach(({ sentence }) => {
      expect(Object.keys(sentence).every((key) => ['kind', 'key', 'w1', 'w2'].includes(key))).toBe(
        true,
      )
    })
  })

  it('Given every shape of archive, should offer only the four sanctioned lines', () => {
    const archives = [
      fromSlots([]),
      fromSlots([2]),
      fromSlots(repeat(2, 3)),
      fromSlots(Array.from({ length: 30 }, (_, i) => (i % 5) as MoodSlot)),
      fromSlots([...repeat(2, 29), 4]),
      fromSlots([...repeat(2, 20), ...repeat(4, 10)]),
    ]
    const keys = new Set<string>()
    archives.forEach((rows) => {
      keys.add(readAffectFrequency(rows).sentence.key)
    })
    expect([...keys].sort()).toEqual([
      'you.map.line.even',
      'you.map.line.first',
      'you.map.line.one',
      'you.map.line.thin',
      'you.map.line.two',
      'you.map.zero.primary',
    ])
  })

  it('Given a lit word, should light exactly one and second at most one', () => {
    const reading = readAffectFrequency(fromSlots([...repeat(2, 20), ...repeat(4, 5)]))
    expect(reading.labelStates.filter((state) => state === 'lit')).toHaveLength(1)
    expect(reading.labelStates.filter((state) => state === 'second')).toHaveLength(1)
    expect(reading.labelStates.filter((state) => state === 'receded')).toHaveLength(3)
  })
})

describe('[readAffectFrequency] the ladder order', () => {
  const isPermutation = (order: readonly MoodSlot[]): boolean =>
    order.length === 5 && new Set(order).size === 5

  it('Given a leader, should open the ladder with it and rank the rest behind it', () => {
    const reading = readAffectFrequency(
      fromSlots([...repeat(2, 14), ...repeat(4, 9), ...repeat(1, 5), ...repeat(3, 2)]),
    )

    expect(reading.ladderOrder).toEqual([2, 4, 1, 3, 0])
    expect(reading.labelStates[reading.ladderOrder[0] as MoodSlot]).toBe('lit')
  })

  it('Given no leader, should fall back to the vocabulary order rather than assert a rank', () => {
    const even = readAffectFrequency(
      fromSlots(Array.from({ length: 30 }, (_, i) => (i % 5) as MoodSlot)),
    )

    expect(even.sentence).toEqual({ kind: 'even', key: 'you.map.line.even' })
    expect(even.ladderOrder).toEqual([0, 1, 2, 3, 4])
  })

  it('Given a thin or empty archive, should hold the vocabulary order', () => {
    expect(readAffectFrequency([]).ladderOrder).toEqual([0, 1, 2, 3, 4])
    expect(readAffectFrequency(fromSlots([2])).ladderOrder).toEqual([0, 1, 2, 3, 4])
    expect(readAffectFrequency(fromSlots(repeat(2, 3))).ladderOrder).toEqual([0, 1, 2, 3, 4])
  })

  it('Given moods the window never saw, should still place all five exactly once', () => {
    const readings = [
      readAffectFrequency(fromSlots(repeat(2, 30))),
      readAffectFrequency(fromSlots([...repeat(2, 20), ...repeat(4, 10)])),
      readAffectFrequency(fromSlots(repeat(2, 3))),
    ]

    readings.forEach((reading) => expect(isPermutation(reading.ladderOrder)).toBe(true))
  })

  it('Given moods the window never saw, should tail the ladder with them in dial order', () => {
    const oneSeen = readAffectFrequency(fromSlots(repeat(2, 30)))
    const twoSeen = readAffectFrequency(fromSlots([...repeat(2, 20), ...repeat(4, 10)]))
    const threeSeen = readAffectFrequency(
      fromSlots([...repeat(3, 14), ...repeat(1, 10), ...repeat(4, 6)]),
    )

    expect(oneSeen.ladderOrder).toEqual([2, 0, 1, 3, 4])
    expect(twoSeen.ladderOrder).toEqual([2, 4, 0, 1, 3])
    expect(threeSeen.ladderOrder).toEqual([3, 1, 4, 0, 2])
  })

  it('Given the sentence and the ladder, should name the same second word on a tie', () => {
    const reading = readAffectFrequency(
      fromSlots([...repeat(2, 12), ...repeat(0, 9), ...repeat(3, 9)]),
    )

    expect(reading.sentence).toEqual({
      kind: 'two',
      key: 'you.map.line.two',
      w1: 2,
      w2: 3,
    })
    expect(reading.ladderOrder[1]).toBe(3)
  })

  it('Given moods tied on count, should break the tie deterministically rather than by input order', () => {
    const first = readAffectFrequency(
      fromSlots([...repeat(2, 12), ...repeat(0, 6), ...repeat(3, 6)]),
    )
    const shuffled = readAffectFrequency(
      fromSlots([...repeat(2, 12), ...repeat(3, 6), ...repeat(0, 6)]),
    )

    expect(first.ladderOrder).toEqual([2, 3, 0, 1, 4])
    expect(shuffled.ladderOrder).toEqual([2, 0, 3, 1, 4])
  })
})
