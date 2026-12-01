import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  today: null as Models.MoodEntry | null,
  queries: [] as { queryKey: unknown[]; enabled: boolean }[],
  fetched: null as Models.MoodEntry | null,
}))

vi.mock('@tides/react-kit', () => ({
  useQuery: (options: { queryKey: unknown[]; enabled: boolean }) => {
    mocks.queries.push(options)
    return { data: options.enabled ? mocks.fetched : undefined, isSuccess: false, isError: false }
  },
}))
vi.mock('../../../../../core/services/auth', () => ({ apiClient: { get: vi.fn() } }))
vi.mock('../../../hooks/use-today-entry', () => ({ useTodayEntry: () => ({ data: mocks.today }) }))

import { useDayEntry } from './use-day-entry'

const entry = (id: string): Models.MoodEntry =>
  ({ id, capturedAt: '2026-10-15T21:40:00.000Z', reflection: '' }) as Models.MoodEntry

let resolved: Models.MoodEntry | null = null

const Probe = (args: Parameters<typeof useDayEntry>[0]) => {
  resolved = useDayEntry(args)
  return null
}

const resolve = (args: Parameters<typeof useDayEntry>[0]) => {
  act(() => {
    TestRenderer.create(createElement(Probe, args))
  })
  return resolved
}

describe('[useDayEntry]', () => {
  beforeEach(() => {
    mocks.today = null
    mocks.queries = []
    mocks.fetched = null
  })

  it('Given the entry the composer just saved, should show it without asking the server', () => {
    const saved = entry('e1')
    expect(resolve({ entryId: 'e1', known: saved })).toBe(saved)
    expect(mocks.queries.every((query) => !query.enabled)).toBe(true)
  })

  it('Given an offline entry that has since synced, should follow the synced row', () => {
    mocks.today = entry('e1')
    expect(resolve({ entryId: 'pending:1', known: entry('pending:1') })).toBe(mocks.today)
  })

  it('Given an offline entry still waiting, should keep the one kept on the phone', () => {
    const kept = entry('pending:1')
    mocks.today = kept
    expect(resolve({ entryId: 'pending:1', known: kept })).toBe(kept)
  })

  it("Given only an id that is today's entry, should read it from today's cache", () => {
    mocks.today = entry('e1')
    expect(resolve({ entryId: 'e1', known: null })).toBe(mocks.today)
    expect(mocks.queries.every((query) => !query.enabled)).toBe(true)
  })

  it('Given only the id of another day, should fetch that entry', () => {
    mocks.fetched = entry('e9')
    expect(resolve({ entryId: 'e9', known: null })).toBe(mocks.fetched)
    expect(mocks.queries.some((query) => query.enabled && query.queryKey.includes('e9'))).toBe(true)
  })

  it('Given the id of another day, should ask for the entry with its capture hour', async () => {
    const { apiClient } = await import('../../../../../core/services/auth')
    resolve({ entryId: 'e9', known: null })
    const fetcher = mocks.queries.find((query) => query.enabled) as unknown as { queryFn: () => Promise<unknown> }

    await fetcher.queryFn()

    expect(apiClient.get).toHaveBeenCalledWith('/mood-entries/e9', { params: { withCaptureHour: true } })
  })
})
