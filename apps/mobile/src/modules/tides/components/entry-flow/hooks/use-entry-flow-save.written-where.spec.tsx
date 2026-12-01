import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  settleAnchorSession: vi.fn(),
  settleAnchorPlace: vi.fn(),
  followSessionFix: vi.fn(),
  outboxEnqueue: vi.fn(),
  prependJourneyEntry: vi.fn(),
}))

vi.mock('@tides/astro', async () => ({
  ...(await vi.importActual<typeof import('@tides/astro')>('@tides/astro')),
  getSky: () => ({ moonPhase: { phase: 'full', illumination: 1 } }),
}))

vi.mock('@tides/http-client', () => ({
  isHttpError: (error: unknown): boolean =>
    typeof error === 'object' && error !== null && 'code' in error,
}))

vi.mock('@tides/react-kit', () => ({
  invalidateQueries: () => {},
  setQueryData: () => {},
  useMutation: ({ mutationFn }: { mutationFn: (input: unknown) => Promise<unknown> }) => ({
    mutate: mutationFn,
    isPending: false,
  }),
}))

vi.mock('../../../../../core/services/auth', () => ({
  apiClient: { post: (...args: unknown[]) => mocks.post(...args) },
  useAuth: () => ({ user: { id: 'user-1' } }),
}))

vi.mock('../../../../health', () => ({
  recordMomentToHealth: async () => undefined,
}))

vi.mock('../../../../notifications', () => ({
  cancelTodayDailyReminder: async () => undefined,
}))

vi.mock('../../../../../core/services/outbox', () => ({
  nextOutboxId: (prefix: string) => `${prefix}:1`,
  outboxStore: {
    enqueue: (...args: unknown[]) => mocks.outboxEnqueue(...args),
    all: () => [],
    updateById: () => {},
  },
}))

vi.mock('../../../hooks/journey-list-cache', () => ({
  prependJourneyEntry: (...args: unknown[]) => mocks.prependJourneyEntry(...args),
  replaceJourneyEntry: () => {},
}))

vi.mock('../../../hooks/use-local-day-range', () => ({
  getLocalDayRange: () => ({
    from: '2026-08-07T00:00:00.000Z',
    to: '2026-08-08T00:00:00.000Z',
  }),
}))

vi.mock('../../../hooks/use-today-entry-cache', () => ({
  readTodayEntryCache: () => null,
  writeTodayEntryCache: () => {},
  writeTodayPlaceCache: () => {},
}))

vi.mock('../../../hooks/weekly-reflection-signal', () => ({
  signalWeeklyReflectionMayBeDue: () => {},
}))

vi.mock('../../../hooks/use-update-entry', () => ({
  useUpdateEntry: () => ({ mutate: vi.fn(), isPending: false }),
}))

vi.mock('../../../lib/anchor-session', () => ({
  ANCHOR_SETTLE_GRACE_MS: 1500,
  settleAnchorSession: mocks.settleAnchorSession,
  settleAnchorPlace: mocks.settleAnchorPlace,
  anchorSessionLabel: () => Promise.resolve(null),
  anchorSessionFix: () => Promise.resolve(null),
}))

vi.mock('../../../lib/stranded-pages', () => ({ setAsideEditedPage: async () => 'kept' }))

vi.mock('../../../hooks/follow-session-fix', () => ({
  followSessionFix: mocks.followSessionFix,
}))

import { useEntryFlowSave } from './use-entry-flow-save'

const NOON_IN_PALMA = new Date('2026-08-07T11:00:00.000Z')
const NIGHT_IN_PALMA = new Date('2026-08-07T22:30:00.000Z')

const PALMA_ANCHOR = { weatherLat: 39.5696, weatherLng: 2.6502, weatherFixAgeMs: 4_000 }
const LIVE_PALMA = { label: 'Palma', source: 'live', freshness: 'fresh' } as const

let captured: ReturnType<typeof useEntryFlowSave> | null = null

const Probe = () => {
  captured = useEntryFlowSave({ existing: null, onSave: () => {}, onSameDay: () => {} })
  return null
}

const commit = async (): Promise<void> => {
  await act(async () => {
    TestRenderer.create(createElement(Probe))
  })
  await act(async () => {
    await captured?.commit({ intensity: 1, moodWord: 'sereno', moodSlot: 1, note: '' })
  })
}

const createdPayload = (): Models.CreateMoodEntryInput =>
  mocks.post.mock.calls[0]![1] as Models.CreateMoodEntryInput

const queuedPayload = (): Models.CreateMoodEntryInput =>
  (mocks.outboxEnqueue.mock.calls[0]![0] as { payload: Models.CreateMoodEntryInput }).payload

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOON_IN_PALMA)
  captured = null
  mocks.post.mockReset().mockResolvedValue({ id: 'entry-1' })
  mocks.settleAnchorSession.mockReset().mockResolvedValue(PALMA_ANCHOR)
  mocks.settleAnchorPlace.mockReset().mockResolvedValue(LIVE_PALMA)
  mocks.followSessionFix.mockReset()
  mocks.outboxEnqueue.mockReset()
  mocks.prependJourneyEntry.mockReset()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[useEntryFlowSave] the light and the place the entry was written in', () => {
  it('Given a live fix with a named city, should send the light at the moment of writing and the city', async () => {
    await commit()

    expect(createdPayload()).toMatchObject({ lightBucket: 'full-light', placeLabel: 'Palma' })
  })

  it('Given an entry written after dark, should send the night', async () => {
    vi.setSystemTime(NIGHT_IN_PALMA)

    await commit()

    expect(createdPayload().lightBucket).toBe('dark')
  })

  it('Given no live fix, should claim neither a light nor a place, and wait for no city', async () => {
    mocks.settleAnchorSession.mockResolvedValue(null)

    await commit()

    expect(createdPayload()).not.toHaveProperty('lightBucket')
    expect(createdPayload()).not.toHaveProperty('placeLabel')
    expect(mocks.settleAnchorPlace).not.toHaveBeenCalled()
  })

  it('Given the city was not named within the grace, should send the light but claim no place', async () => {
    mocks.settleAnchorPlace.mockResolvedValue(null)

    await commit()

    expect(createdPayload().lightBucket).toBe('full-light')
    expect(createdPayload()).not.toHaveProperty('placeLabel')
  })

  it('Given the city wait, should never stretch the save past the one shared grace', async () => {
    await commit()

    const placeBudgetMs = mocks.settleAnchorPlace.mock.calls[0]![0] as number
    expect(placeBudgetMs).toBeLessThanOrEqual(1500)
  })

  it('Given the follow-up, should hand it the same capture instant the entry was posted with', async () => {
    await commit()

    const followUp = mocks.followSessionFix.mock.calls[0]![0] as { capturedAt: string }
    expect(followUp.capturedAt).toBe(createdPayload().capturedAt)
  })

  it('Given the network is unreachable, should queue the light and the city read at capture, not at replay', async () => {
    mocks.post.mockRejectedValue({ code: 'NETWORK_ERROR' })

    await commit()

    expect(queuedPayload()).toMatchObject({
      capturedAt: NOON_IN_PALMA.toISOString(),
      lightBucket: 'full-light',
      placeLabel: 'Palma',
    })
  })

  it('Given a queued save, should let the waiting card already say the light it was written in', async () => {
    mocks.post.mockRejectedValue({ code: 'NETWORK_ERROR' })

    await commit()

    expect(mocks.prependJourneyEntry.mock.calls[0]![0]).toMatchObject({ lightBucket: 'full-light' })
  })
})
