import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'
import type { DayEntryLookup } from '../../../modules/tides/lib/stranded-pages'
import type { LocalDayRange } from '../../../modules/tides/hooks/use-local-day-range'

type AppStateListener = (state: string) => void

const mocks = vi.hoisted(() => ({
  listeners: [] as Array<(state: string) => void>,
  currentState: 'active',
  get: vi.fn(),
  setAsideStrandedEditDrafts: vi.fn(async (_sweep: unknown) => {}),
  settleCommittingNewEntryDrafts: vi.fn(async (_lookUp: unknown) => {}),
  readJourneyList: vi.fn((): unknown[] => []),
}))

vi.mock('react-native', () => ({
  AppState: {
    get currentState() {
      return mocks.currentState
    },
    addEventListener: (_event: string, listener: AppStateListener) => {
      mocks.listeners.push(listener)
      return { remove: () => { mocks.listeners = mocks.listeners.filter((other) => other !== listener) } }
    },
  },
}))

vi.mock('@tides/http-client', () => ({
  isHttpError: (error: unknown): boolean => typeof error === 'object' && error !== null && 'status' in error,
}))

vi.mock('../../services/auth', () => ({
  apiClient: { get: (...args: unknown[]) => mocks.get(...args) },
}))

vi.mock('../../../modules/tides/hooks/journey-list-cache', () => ({
  readJourneyList: () => mocks.readJourneyList(),
}))

vi.mock('../../../modules/tides/lib/stranded-pages', () => ({
  setAsideStrandedEditDrafts: (sweep: unknown) => mocks.setAsideStrandedEditDrafts(sweep),
  settleCommittingNewEntryDrafts: (lookUp: unknown) => mocks.settleCommittingNewEntryDrafts(lookUp),
}))

import { useStrandedPagesSweep } from './use-stranded-pages-sweep'

const Probe = ({ hydrated }: { hydrated: boolean }) => {
  useStrandedPagesSweep(hydrated)
  return null
}

const RANGE: LocalDayRange = { from: '2026-10-24T22:00:00.000Z', to: '2026-10-25T23:00:00.000Z' }

const mount = async (hydrated = true): Promise<void> => {
  await act(async () => {
    TestRenderer.create(createElement(Probe, { hydrated }))
  })
}

const lookUpGiven = async (): Promise<(range: LocalDayRange) => Promise<DayEntryLookup>> => {
  await mount()
  const [lookUp] = mocks.settleCommittingNewEntryDrafts.mock.calls.at(-1) ?? []
  return lookUp as (range: LocalDayRange) => Promise<DayEntryLookup>
}

beforeEach(() => {
  vi.useFakeTimers()
  mocks.listeners = []
  mocks.currentState = 'active'
  mocks.get.mockReset()
  mocks.setAsideStrandedEditDrafts.mockClear()
  mocks.settleCommittingNewEntryDrafts.mockClear()
  mocks.readJourneyList.mockReset()
  mocks.readJourneyList.mockReturnValue([])
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[useStrandedPagesSweep]', () => {
  it('Given the caches not yet read from disk, should look at nothing', async () => {
    await mount(false)

    expect(mocks.setAsideStrandedEditDrafts).not.toHaveBeenCalled()
    expect(mocks.settleCommittingNewEntryDrafts).not.toHaveBeenCalled()
  })

  it('Given the caches read, then the app back in front, then a minute open, should look again each time', async () => {
    await mount()
    expect(mocks.setAsideStrandedEditDrafts).toHaveBeenCalledTimes(1)

    act(() => mocks.listeners.forEach((listener) => listener('active')))
    expect(mocks.setAsideStrandedEditDrafts).toHaveBeenCalledTimes(2)

    act(() => { vi.advanceTimersByTime(60_000) })
    expect(mocks.setAsideStrandedEditDrafts).toHaveBeenCalledTimes(3)
    expect(mocks.settleCommittingNewEntryDrafts).toHaveBeenCalledTimes(3)
  })

  it('Given the app in the background, should not look on the minute', async () => {
    await mount()
    mocks.currentState = 'background'

    act(() => { vi.advanceTimersByTime(60_000) })

    expect(mocks.setAsideStrandedEditDrafts).toHaveBeenCalledTimes(1)
  })

  it('Given an older page whose entry the journey holds, should hand that entry to the sweep', async () => {
    const entry = { id: 'entry-1', capturedAt: RANGE.from } as Models.MoodEntry
    mocks.readJourneyList.mockReturnValue([entry])
    await mount()

    const [sweep] = mocks.setAsideStrandedEditDrafts.mock.calls[0] ?? []
    const { entryOf } = sweep as { entryOf: (entryId: string) => Models.MoodEntry | null }
    expect(entryOf('entry-1')).toBe(entry)
    expect(entryOf('entry-2')).toBeNull()
  })

  it('Given the day looked up holds an entry, should report what it holds', async () => {
    const entry = { id: 'entry-1' } as Models.MoodEntry
    mocks.get.mockResolvedValue(entry)
    const lookUp = await lookUpGiven()

    expect(await lookUp(RANGE)).toEqual({ kind: 'found', entry })
    expect(mocks.get).toHaveBeenCalledWith('/mood-entries/today', { params: RANGE })
  })

  it('Given no connection, a closed session or a server fault, should say the day is out of reach', async () => {
    const lookUp = await lookUpGiven()

    for (const error of [{ status: 0 }, { status: 401 }, { status: 403 }, { status: 503 }, new Error('offline')]) {
      mocks.get.mockRejectedValueOnce(error)
      expect(await lookUp(RANGE)).toEqual({ kind: 'unreachable' })
    }
  })

  it('Given the server answers with no entry, should report the day empty', async () => {
    mocks.get.mockResolvedValue(null)
    const lookUp = await lookUpGiven()

    expect(await lookUp(RANGE)).toEqual({ kind: 'found', entry: null })
  })
})
