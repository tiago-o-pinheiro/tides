import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  today: null as Models.MoodEntry | null,
  fetched: null as Models.MoodEntry | null,
  fetchSettled: 'pending' as 'pending' | 'success' | 'error',
  fetchError: null as unknown,
  refetch: vi.fn(),
}))

vi.mock('@tides/react-kit', () => ({
  useQuery: (options: { enabled: boolean }) => ({
    data: options.enabled ? mocks.fetched ?? undefined : undefined,
    isSuccess: options.enabled && mocks.fetchSettled === 'success',
    isError: options.enabled && mocks.fetchSettled === 'error',
    error: mocks.fetchError,
    refetch: mocks.refetch,
  }),
}))
vi.mock('../../../../../core/services/auth', () => ({ apiClient: { get: vi.fn() } }))
vi.mock('../../../hooks/use-today-entry', () => ({ useTodayEntry: () => ({ data: mocks.today }) }))

import { useDayEntryState, type DayEntryStatus } from './use-day-entry-state'

const entry = (id: string): Models.MoodEntry =>
  ({ id, capturedAt: '2026-10-15T21:40:00.000Z', reflection: '' }) as Models.MoodEntry

let resolved: { entry: Models.MoodEntry | null; status: DayEntryStatus; retry: () => void } | null = null

const Probe = (args: Parameters<typeof useDayEntryState>[0]) => {
  resolved = useDayEntryState(args)
  return null
}

const resolve = (args: Parameters<typeof useDayEntryState>[0]) => {
  act(() => {
    TestRenderer.create(createElement(Probe, args))
  })
  return resolved!
}

describe('[useDayEntryState]', () => {
  beforeEach(() => {
    mocks.today = null
    mocks.fetched = null
    mocks.fetchSettled = 'pending'
    mocks.fetchError = null
    mocks.refetch.mockReset()
  })

  it('Given a known entry, should be ready with it', () => {
    const known = entry('e1')
    expect(resolve({ entryId: 'e1', known })).toMatchObject({ entry: known, status: 'ready' })
  })

  it('Given another day still being fetched, should be loading', () => {
    expect(resolve({ entryId: 'e9', known: null })).toMatchObject({ entry: null, status: 'loading' })
  })

  it('Given another day that arrived, should be ready with it', () => {
    mocks.fetched = entry('e9')
    mocks.fetchSettled = 'success'
    expect(resolve({ entryId: 'e9', known: null })).toMatchObject({ entry: mocks.fetched, status: 'ready' })
  })

  it('Given a fetch that settled with no entry, should be missing', () => {
    mocks.fetchSettled = 'success'
    expect(resolve({ entryId: 'e9', known: null }).status).toBe('missing')
  })

  it('Given a fetch that failed with a not-found, should be missing', () => {
    mocks.fetchSettled = 'error'
    mocks.fetchError = { status: 404 }
    expect(resolve({ entryId: 'e9', known: null }).status).toBe('missing')
  })

  it.each([{ status: 500 }, { status: 0 }, new Error('Network Error')])('Given a transport or server failure %o, should be a retryable error and never a deleted day', (failure) => {
    mocks.fetchSettled = 'error'
    mocks.fetchError = failure
    const state = resolve({ entryId: 'e9', known: null })

    expect(state.status).toBe('error')
    state.retry()
    expect(mocks.refetch).toHaveBeenCalledTimes(1)
  })

  it('Given an id still pending offline, should keep loading and never call it missing', () => {
    mocks.fetchSettled = 'success'
    expect(resolve({ entryId: 'pending:1', known: null }).status).toBe('loading')
  })
})
