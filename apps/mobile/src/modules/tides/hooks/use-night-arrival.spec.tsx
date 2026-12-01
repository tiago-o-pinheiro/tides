import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ announce: vi.fn() }))

vi.mock('react-native', () => ({ AccessibilityInfo: { announceForAccessibility: mocks.announce } }))
vi.mock('../../language', () => ({ useTranslate: () => (key: string) => key }))

import type { DiaryRow } from './diary-rows'
import { useNightArrival } from './use-night-arrival'

const nightRow = (dayKey: string) => ({ kind: 'night', key: `night-${dayKey}`, night: { dayKey } }) as unknown as DiaryRow
const dayRow = { kind: 'day', key: 'e1' } as unknown as DiaryRow

const mount = (rows: DiaryRow[], nightDayKey: string | null) => {
  const scrollToIndex = vi.fn()
  const onArrived = vi.fn()
  const listRef = { current: { scrollToIndex, scrollToOffset: vi.fn() } }
  let result!: ReturnType<typeof useNightArrival>
  const Probe = (props: { rows: DiaryRow[]; nightDayKey: string | null }) => {
    result = useNightArrival({ ...props, onArrived, listRef: listRef as never })
    return null
  }
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(Probe, { rows, nightDayKey }))
  })
  return {
    result: () => result,
    scrollToIndex,
    onArrived,
    update: (next: DiaryRow[], key: string | null) => act(() => tree.update(createElement(Probe, { rows: next, nightDayKey: key }))),
  }
}

describe('[useNightArrival]', () => {
  beforeEach(() => mocks.announce.mockClear())

  it('Given a saved night already in the list, should scroll to it, focus it and announce the save once', () => {
    const arrival = mount([dayRow, nightRow('2026-10-15')], '2026-10-15')

    expect(arrival.scrollToIndex).toHaveBeenCalledWith(expect.objectContaining({ index: 1, animated: false }))
    expect(arrival.result().focusedNightDayKey).toBe('2026-10-15')
    expect(mocks.announce).toHaveBeenCalledWith('entry.dream.saved.haze')
    expect(arrival.onArrived).toHaveBeenCalledTimes(1)
  })

  it('Given the night not yet in the list, should wait for it and then arrive', () => {
    const arrival = mount([dayRow], '2026-10-15')
    expect(arrival.onArrived).not.toHaveBeenCalled()

    arrival.update([dayRow, nightRow('2026-10-15')], '2026-10-15')

    expect(arrival.onArrived).toHaveBeenCalledTimes(1)
  })

  it('Given rows changing afterwards, should not scroll or announce again', () => {
    const arrival = mount([dayRow, nightRow('2026-10-15')], '2026-10-15')

    arrival.update([dayRow, dayRow, nightRow('2026-10-15')], '2026-10-15')

    expect(arrival.scrollToIndex).toHaveBeenCalledTimes(1)
    expect(mocks.announce).toHaveBeenCalledTimes(1)
  })

  it('Given no night to arrive at, should do nothing', () => {
    const arrival = mount([dayRow], null)

    expect(arrival.onArrived).not.toHaveBeenCalled()
    expect(mocks.announce).not.toHaveBeenCalled()
  })
})
