import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearQueryStore } from '@tides/react-kit'

const mocks = vi.hoisted(() => ({ get: vi.fn(), writeTodayEntryCache: vi.fn() }))
vi.mock('../../../core/services/auth', () => ({ apiClient: { get: mocks.get } }))
vi.mock('../../../common/components/ambient-motion/hooks/use-app-active', () => ({ useAppActive: () => true }))
vi.mock('./use-today-entry-cache', () => ({ writeTodayEntryCache: mocks.writeTodayEntryCache }))

import { useTodayEntry } from './use-today-entry'
import { getLocalDayRange } from './use-local-day-range'

let api!: ReturnType<typeof useTodayEntry>
let tree: TestRenderer.ReactTestRenderer | undefined
const Probe = () => { api = useTodayEntry(); return null }

beforeEach(() => {
  clearQueryStore()
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 9, 15, 23, 59, 59))
  mocks.get.mockReset().mockResolvedValue(null)
})
afterEach(() => {
  act(() => tree?.unmount())
  vi.useRealTimers()
})

describe('[useTodayEntry] midnight', () => {
  it('releases yesterday’s held entry at local midnight so D2 stops suppressing the hold hint', async () => {
    const previous = { id: 'today', capturedAt: new Date(2026, 9, 15, 9).toISOString() }
    mocks.get.mockResolvedValueOnce(previous).mockResolvedValueOnce(null)
    await act(async () => { tree = TestRenderer.create(createElement(Probe)) })
    expect(api.data?.id).toBe('today')
    await act(async () => { vi.advanceTimersByTime(1000) })
    expect(mocks.get).toHaveBeenLastCalledWith('/mood-entries/today', { params: { ...getLocalDayRange(new Date(2026, 9, 16)), withCaptureHour: true } })
    expect(api.data).toBeNull()
  })
})
