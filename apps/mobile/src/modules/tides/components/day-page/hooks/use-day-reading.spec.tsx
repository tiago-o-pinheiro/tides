import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  aiOn: true,
  insight: null as Models.InsightItem | null,
  settled: true,
  polled: [] as (string | null)[],
}))

vi.mock('../../../../../core/services/auth', () => ({
  useAuth: () => ({ user: { aiReflectionsEnabled: mocks.aiOn } }),
}))
vi.mock('../../../hooks/use-insight-poller', () => ({
  useInsightPoller: (id: string | null) => {
    mocks.polled.push(id)
    return { insight: id === null ? null : mocks.insight, settled: id === null || mocks.settled }
  },
}))

import { useDayReading } from './use-day-reading'

const now = new Date()

const entry = (overrides: Partial<Models.MoodEntry> = {}): Models.MoodEntry =>
  ({ id: 'e1', capturedAt: now.toISOString(), reflection: 'Otra vez la reunión.', ...overrides }) as Models.MoodEntry

let state: ReturnType<typeof useDayReading> | null = null

const Probe = (args: Parameters<typeof useDayReading>[0]) => {
  state = useDayReading(args)
  return null
}

const read = (args: Parameters<typeof useDayReading>[0]) => {
  act(() => {
    TestRenderer.create(createElement(Probe, args))
  })
  return state
}

describe('[useDayReading]', () => {
  beforeEach(() => {
    mocks.aiOn = true
    mocks.insight = null
    mocks.settled = true
    mocks.polled = []
  })

  it("Given today's entry saved a moment ago, should poll for its reading and wait", () => {
    expect(read({ entry: entry(), safetyConcern: false })?.reading.kind).toBe('waiting')
    expect(mocks.polled).toContain('e1')
  })

  it('Given the first fetch of the reading is still out, should not be settled; once it answers, with a reading or nothing, should be', () => {
    mocks.settled = false
    expect(read({ entry: entry(), safetyConcern: false })?.settled).toBe(false)
    mocks.settled = true
    expect(read({ entry: entry(), safetyConcern: false })?.settled).toBe(true)
  })

  it.each([
    ['a flagged entry', { entry: entry({ safetyFlag: true }), safetyConcern: false }],
    ['a safety concern', { entry: entry(), safetyConcern: true }],
    ['an entry kept offline', { entry: entry({ id: 'pending:1' }), safetyConcern: false }],
    ['a paused probe', { entry: entry(), safetyConcern: false, paused: true }],
  ])('Given %s, should be settled at once and request no reading', (_, args) => {
    mocks.settled = false
    expect(read(args)?.settled).toBe(true)
    expect(mocks.polled.every((id) => id === null)).toBe(true)
  })

  it('Given the entry has not arrived yet, should not be settled and request nothing', () => {
    expect(read({ entry: null, safetyConcern: false })?.settled).toBe(false)
    expect(mocks.polled.every((id) => id === null)).toBe(true)
  })

  it('Given the reading arrives, should show it', () => {
    mocks.insight = { title: 'La reunión', body: 'Hablas de la reunión.' } as Models.InsightItem
    expect(read({ entry: entry(), safetyConcern: false })?.reading.kind).toBe('reading')
  })

  it('Given a flagged entry, should show the support copy and never poll for a reading', () => {
    expect(read({ entry: entry({ safetyFlag: true }), safetyConcern: false })?.reading.kind).toBe('support')
    expect(read({ entry: entry(), safetyConcern: true })?.reading.kind).toBe('support')
    expect(mocks.polled.every((id) => id === null)).toBe(true)
  })

  it('Given an entry kept offline, should not poll and should say it waits for the connection', () => {
    expect(read({ entry: entry({ id: 'pending:1' }), safetyConcern: false })?.reading.kind).toBe('offline')
    expect(mocks.polled.every((id) => id === null)).toBe(true)
  })

  it('Given AI reflections off, should not poll and only confirm the save', () => {
    mocks.aiOn = false
    expect(read({ entry: entry(), safetyConcern: false })?.reading.kind).toBe('off')
    expect(mocks.polled.every((id) => id === null)).toBe(true)
  })
})
