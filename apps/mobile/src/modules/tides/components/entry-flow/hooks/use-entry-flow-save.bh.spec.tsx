import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  get: vi.fn(),
  onSameDay: vi.fn(),
  onSave: vi.fn(),
  onError: vi.fn(),
  updateEntryMutate: vi.fn(),
}))

vi.mock('@tides/astro', async () => ({
  ...(await vi.importActual<typeof import('@tides/astro')>('@tides/astro')),
  getSky: () => ({ moonPhase: { phase: 'full', illumination: 1 } }),
}))

vi.mock('@tides/http-client', () => ({
  isHttpError: (error: unknown): boolean =>
    typeof error === 'object' && error !== null && ('code' in error || 'status' in error),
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
  apiClient: {
    post: (...args: unknown[]) => mocks.post(...args),
    get: (...args: unknown[]) => mocks.get(...args),
  },
  useAuth: () => ({
    user: { id: 'user-1', locationLabel: 'Barcelona, Spain', locationLat: 41.3874, locationLng: 2.1686 },
  }),
}))

vi.mock('../../../../health', () => ({ recordMomentToHealth: () => {} }))
vi.mock('../../../../notifications', () => ({ cancelTodayDailyReminder: async () => undefined }))
vi.mock('../../../../../core/services/outbox', () => ({
  nextOutboxId: (prefix: string) => `${prefix}:1`,
  outboxStore: { enqueue: () => {}, all: () => [], updateById: () => {} },
}))
vi.mock('../../../hooks/journey-list-cache', () => ({
  prependJourneyEntry: () => {},
  replaceJourneyEntry: () => {},
}))
vi.mock('../../../hooks/use-local-day-range', () => ({
  getLocalDayRange: () => ({ from: '2026-08-07T00:00:00.000Z', to: '2026-08-08T00:00:00.000Z' }),
}))
vi.mock('../../../hooks/use-today-entry-cache', () => ({
  readTodayEntryCache: () => null,
  writeTodayEntryCache: () => {},
  writeTodayPlaceCache: () => {},
}))
vi.mock('../../../hooks/weekly-reflection-signal', () => ({ signalWeeklyReflectionMayBeDue: () => {} }))
vi.mock('../../../hooks/use-update-entry', () => ({
  useUpdateEntry: () => ({ mutate: mocks.updateEntryMutate, isPending: false }),
}))
vi.mock('../../../lib/anchor-session', () => ({
  ANCHOR_SETTLE_GRACE_MS: 1500,
  settleAnchorSession: async () => null,
  settleAnchorPlace: async () => null,
  anchorSessionLabel: async () => null,
  anchorSessionFix: async () => null,
}))
vi.mock('../../../lib/stranded-pages', () => ({ setAsideEditedPage: async () => 'kept' }))

vi.mock('../../../hooks/follow-session-fix', () => ({ followSessionFix: () => {} }))
vi.mock('../../../lib/live-coords', () => ({ readLiveCoords: () => null }))

import { useEntryFlowSave } from './use-entry-flow-save'

const WORDS = 'a quiet day'

const TODAY: Models.MoodEntry = {
  id: 'entry-1',
  userId: 'user-1',
  intensity: 4,
  moodSlot: 2,
  descriptor: 'sereno',
  reflection: WORDS,
  capturedAt: '2026-08-07T09:00:00.000Z',
  weather: null,
  moonPhase: null,
  moonSign: null,
  createdAt: '2026-08-07T09:00:00.000Z',
  updatedAt: '2026-08-07T09:00:00.000Z',
}

let captured: ReturnType<typeof useEntryFlowSave> | null = null

const Probe = () => {
  captured = useEntryFlowSave({
    existing: null,
    onSave: mocks.onSave,
    onSameDay: mocks.onSameDay,
    onError: mocks.onError,
  })
  return null
}

const commit = async (): Promise<void> => {
  await act(async () => {
    TestRenderer.create(createElement(Probe))
  })
  await act(async () => {
    await captured?.commit({ intensity: 3, moodWord: 'sereno', moodSlot: 2, note: WORDS })
  })
}

describe('[useEntryFlowSave] BH: a save whose reply was lost', () => {
  beforeEach(() => {
    captured = null
    mocks.post.mockReset()
    mocks.get.mockReset()
    mocks.onSameDay.mockReset()
    mocks.onSave.mockReset()
    mocks.onError.mockReset()
    mocks.updateEntryMutate.mockReset()
  })

  it("BH-2: Given the server already holds exactly her words from a save whose reply was lost, should finish as saved rather than join the page to itself", async () => {
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS', status: 409 })
    mocks.get.mockResolvedValue(TODAY)

    await commit()

    expect(mocks.onSameDay).not.toHaveBeenCalled()
    expect(mocks.onSave).toHaveBeenCalledWith(TODAY)
    expect(mocks.onError).not.toHaveBeenCalled()
  })
})
