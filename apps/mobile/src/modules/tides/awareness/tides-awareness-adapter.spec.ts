import { describe, expect, it } from 'vitest'
import { RECAP_WINDOW_DAYS } from '../components/journey-light-reflection/lib/select-light-reflection'
import {
  MOOD_WEIGHT_SIGNAL,
  TIDES_SHIFT_WINDOWS,
  TIDES_SIGNALS,
  toAwarenessEvents,
} from './tides-awareness-adapter'

describe('[toAwarenessEvents]', () => {
  it('Given a valenced entry, should map id, at and moodWeight', () => {
    expect(
      toAwarenessEvents([{ id: 'a', capturedAt: '2026-03-14T12:00:00.000Z', moodSlot: 3 }]),
    ).toEqual([
      { id: 'a', at: '2026-03-14T12:00:00.000Z', kind: 'check-in', measures: { moodWeight: 3 } },
    ])
  })

  it('Given an entry with a null moodSlot, should skip it', () => {
    expect(
      toAwarenessEvents([
        { id: 'a', capturedAt: '2026-03-14T12:00:00.000Z', moodSlot: null },
        { id: 'b', capturedAt: '2026-03-13T12:00:00.000Z', moodSlot: 0 },
      ]).map((event) => event.id),
    ).toEqual(['b'])
  })
})

describe('[TIDES_SHIFT_WINDOWS]', () => {
  it('Given the shift windows, should stay within the recap window', () => {
    expect(TIDES_SHIFT_WINDOWS.recentDays + TIDES_SHIFT_WINDOWS.baselineDays).toBeLessThanOrEqual(
      RECAP_WINDOW_DAYS,
    )
  })

  it('Given the signal list, should hold the mood weight signal', () => {
    expect(TIDES_SIGNALS).toEqual([MOOD_WEIGHT_SIGNAL])
  })
})
