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
  enqueue: vi.fn(),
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
  outboxStore: { enqueue: (item: unknown) => mocks.enqueue(item), all: () => [], updateById: () => {} },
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

const WORDS = 'Lo que dejé para luego.'

const MOOD_LESS_PAGE = { intensity: 2, moodWord: '', moodSlot: undefined, note: WORDS }

const SAVED: Models.MoodEntry = {
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: null,
  descriptor: '',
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

const commitMoodLess = async (): Promise<void> => {
  await act(async () => {
    TestRenderer.create(createElement(Probe))
  })
  await act(async () => {
    await captured?.commit(MOOD_LESS_PAGE)
  })
}

const postedPayload = (): Record<string, unknown> => mocks.post.mock.calls[0]?.[1] as Record<string, unknown>

describe('[useEntryFlowSave] a page saved with no mood', () => {
  beforeEach(() => {
    captured = null
    mocks.post.mockReset()
    mocks.get.mockReset()
    mocks.onSameDay.mockReset()
    mocks.onSave.mockReset()
    mocks.onError.mockReset()
    mocks.updateEntryMutate.mockReset()
    mocks.enqueue.mockReset()
  })

  it('Given her words and no mood, should create the entry with an empty descriptor and no slot, and hand the saved page on', async () => {
    mocks.post.mockResolvedValue(SAVED)

    await commitMoodLess()

    expect(mocks.post).toHaveBeenCalledTimes(1)
    expect(postedPayload()).toMatchObject({ intensity: 3, descriptor: '', reflection: WORDS, moonPhase: { phase: 'full', illumination: 1 } })
    expect(postedPayload()).not.toHaveProperty('moodSlot')
    expect(mocks.onSave).toHaveBeenCalledWith(SAVED)
    expect(mocks.onError).not.toHaveBeenCalled()
  })

  it('Given no network, should queue the mood-less page and hand on a page that holds no mood', async () => {
    mocks.post.mockRejectedValue({ code: 'NETWORK_ERROR' })

    await commitMoodLess()

    expect(mocks.enqueue).toHaveBeenCalledTimes(1)
    expect((mocks.enqueue.mock.calls[0]?.[0] as { payload: Record<string, unknown> }).payload).not.toHaveProperty('moodSlot')
    expect(mocks.onSave).toHaveBeenCalledWith(expect.objectContaining({ moodSlot: null, descriptor: '', reflection: WORDS }))
    expect(mocks.onError).not.toHaveBeenCalled()
  })

  it('Given the reply was lost and the server already holds this mood-less page, should finish as saved rather than join the page to itself', async () => {
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS', status: 409 })
    mocks.get.mockResolvedValue(SAVED)

    await commitMoodLess()

    expect(mocks.onSameDay).not.toHaveBeenCalled()
    expect(mocks.onSave).toHaveBeenCalledWith(SAVED)
  })
})
