import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { REFLECTION_MAX_LENGTH, type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  get: vi.fn(),
  onSameDay: vi.fn(),
  invalidateQueries: vi.fn(),
  getQueryData: vi.fn(),
  settleAnchorSession: vi.fn(),
  settleAnchorPlace: vi.fn(),
  anchorSessionLabel: vi.fn(),
  anchorSessionFix: vi.fn(),
  followSessionFix: vi.fn(),
  writeTodayPlaceCache: vi.fn(),
  readLiveCoords: vi.fn(),
  updateEntryMutate: vi.fn(),
  getSky: vi.fn(),
  outboxEnqueue: vi.fn(),
  recordMomentToHealth: vi.fn(),
  outboxAll: vi.fn(),
  outboxUpdateById: vi.fn(),
  readTodayEntryCache: vi.fn(),
  prependJourneyEntry: vi.fn(),
  replaceJourneyEntry: vi.fn(),
  onSave: vi.fn(),
  onError: vi.fn(),
  onSetAside: vi.fn(),
  setAsideEditedPage: vi.fn(async (_page: unknown): Promise<'kept' | 'nothing-new' | 'not-stored'> => 'kept'),
}))

vi.mock('@tides/astro', async () => ({
  ...(await vi.importActual<typeof import('@tides/astro')>('@tides/astro')),
  getSky: (...args: unknown[]) => mocks.getSky(...args),
}))

vi.mock('@tides/http-client', () => ({
  isHttpError: (error: unknown): boolean =>
    typeof error === 'object' && error !== null && ('code' in error || 'status' in error),
}))

vi.mock('@tides/react-kit', () => ({
  invalidateQueries: mocks.invalidateQueries,
  getQueryData: mocks.getQueryData,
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
    user: {
      id: 'user-1',
      locationLabel: 'Barcelona, Spain',
      locationLat: 41.3874,
      locationLng: 2.1686,
    },
  }),
}))

vi.mock('../../../../health', () => ({
  recordMomentToHealth: (...args: unknown[]) => mocks.recordMomentToHealth(...args),
}))

vi.mock('../../../../notifications', () => ({
  cancelTodayDailyReminder: async () => undefined,
}))

vi.mock('../../../../../core/services/outbox', () => ({
  nextOutboxId: (prefix: string) => `${prefix}:1`,
  outboxStore: {
    enqueue: (...args: unknown[]) => mocks.outboxEnqueue(...args),
    all: () => mocks.outboxAll(),
    updateById: (...args: unknown[]) => mocks.outboxUpdateById(...args),
  },
}))

vi.mock('../../../hooks/journey-list-cache', () => ({
  prependJourneyEntry: (...args: unknown[]) => mocks.prependJourneyEntry(...args),
  replaceJourneyEntry: (...args: unknown[]) => mocks.replaceJourneyEntry(...args),
}))

vi.mock('../../../hooks/use-local-day-range', () => ({
  getLocalDayRange: () => ({
    from: '2026-08-07T00:00:00.000Z',
    to: '2026-08-08T00:00:00.000Z',
  }),
}))

vi.mock('../../../hooks/use-today-entry-cache', () => ({
  readTodayEntryCache: (...args: unknown[]) => mocks.readTodayEntryCache(...args),
  writeTodayEntryCache: () => {},
  writeTodayPlaceCache: (...args: unknown[]) => mocks.writeTodayPlaceCache(...args),
}))

vi.mock('../../../hooks/weekly-reflection-signal', () => ({
  signalWeeklyReflectionMayBeDue: () => {},
}))

vi.mock('../../../hooks/use-update-entry', () => ({
  useUpdateEntry: () => ({ mutate: mocks.updateEntryMutate, isPending: false }),
}))

vi.mock('../../../lib/anchor-session', () => ({
  ANCHOR_SETTLE_GRACE_MS: 1500,
  settleAnchorSession: mocks.settleAnchorSession,
  settleAnchorPlace: mocks.settleAnchorPlace,
  anchorSessionLabel: mocks.anchorSessionLabel,
  anchorSessionFix: mocks.anchorSessionFix,
}))

vi.mock('../../../hooks/follow-session-fix', () => ({
  followSessionFix: mocks.followSessionFix,
}))

vi.mock('../../../lib/stranded-pages', () => ({
  setAsideEditedPage: (page: unknown) => mocks.setAsideEditedPage(page),
}))

vi.mock('../../../lib/live-coords', () => ({
  readLiveCoords: mocks.readLiveCoords,
}))

import { useEntryFlowSave } from './use-entry-flow-save'
import { clearReadingWaitClock, readingRequestedAt } from '../../../hooks/reading-wait-clock'

const PALMA_ANCHOR = {
  weatherLat: 39.5696,
  weatherLng: 2.6502,
  weatherFixAgeMs: 305_000,
}

const PALMA = { label: 'Palma', source: 'live', freshness: 'fresh' } as const

let captured: ReturnType<typeof useEntryFlowSave> | null = null

type ProbeProps = {
  existing?: Models.MoodEntry | null
  carried?: readonly string[]
  onSafetyConcern?: () => void
  resuming?: { threadId: string; label: string; sourceEntryId?: string } | null
}

const Probe = ({ existing = null, carried, onSafetyConcern, resuming }: ProbeProps) => {
  captured = useEntryFlowSave({
    existing,
    carried,
    resuming,
    onSave: mocks.onSave,
    onSameDay: mocks.onSameDay,
    onSetAside: mocks.onSetAside,
    onError: mocks.onError,
    onSafetyConcern,
  })
  return null
}

const commit = async (
  props: ProbeProps = {},
  note = 'a quiet day',
): Promise<void> => {
  await act(async () => {
    TestRenderer.create(createElement(Probe, props))
  })
  await act(async () => {
    await captured?.commit({
      intensity: 3,
      moodWord: 'sereno',
      moodSlot: 2,
      note,
    })
  })
}

const EXISTING_ENTRY: Models.MoodEntry = {
  id: 'entry-1',
  userId: 'user-1',
  intensity: 2,
  moodSlot: 1,
  descriptor: 'sereno',
  reflection: 'a quiet morning',
  capturedAt: '2026-08-07T09:00:00.000Z',
  weather: null,
  moonPhase: null,
  moonSign: null,
  createdAt: '2026-08-07T09:00:00.000Z',
  updatedAt: '2026-08-07T09:00:00.000Z',
}

const createdPayload = (): Models.CreateMoodEntryInput =>
  mocks.post.mock.calls[0]![1] as Models.CreateMoodEntryInput

beforeEach(() => {
  mocks.invalidateQueries.mockReset()
  mocks.getQueryData.mockReset()
  captured = null
  mocks.post.mockReset()
  mocks.post.mockResolvedValue({ id: 'entry-1' })
  mocks.get.mockReset()
  mocks.get.mockResolvedValue(null)
  mocks.onSameDay.mockReset()
  mocks.updateEntryMutate.mockReset()
  mocks.updateEntryMutate.mockResolvedValue({ ...EXISTING_ENTRY })
  mocks.settleAnchorSession.mockReset()
  mocks.settleAnchorSession.mockResolvedValue(PALMA_ANCHOR)
  mocks.settleAnchorPlace.mockReset()
  mocks.settleAnchorPlace.mockResolvedValue(null)
  mocks.anchorSessionLabel.mockReset()
  mocks.anchorSessionLabel.mockResolvedValue(PALMA)
  mocks.anchorSessionFix.mockReset()
  mocks.anchorSessionFix.mockResolvedValue(PALMA_ANCHOR)
  mocks.followSessionFix.mockReset()
  mocks.writeTodayPlaceCache.mockReset()
  mocks.readLiveCoords.mockReset()
  mocks.getSky.mockReset()
  mocks.getSky.mockReturnValue({ moonPhase: { phase: 'full', illumination: 1 } })
  mocks.outboxEnqueue.mockReset()
  mocks.recordMomentToHealth.mockReset()
  mocks.outboxAll.mockReset()
  mocks.outboxAll.mockReturnValue([])
  mocks.outboxUpdateById.mockReset()
  mocks.readTodayEntryCache.mockReset()
  mocks.readTodayEntryCache.mockReturnValue(null)
  mocks.prependJourneyEntry.mockReset()
  mocks.replaceJourneyEntry.mockReset()
  mocks.onSave.mockReset()
  mocks.onError.mockReset()
  mocks.onSetAside.mockReset()
  mocks.setAsideEditedPage.mockReset()
  mocks.setAsideEditedPage.mockResolvedValue('kept')
})

describe('[useEntryFlowSave] the anchor is settled before the entry exists', () => {
  const resuming = { threadId: 't1', label: 'las actas', sourceEntryId: 'source-1' }

  it.each([false, true])('invalidates the Ecos reads when a create lands, including duplicate recovery: %s', async (duplicate) => {
    if (duplicate) {
      mocks.post.mockRejectedValueOnce({ code: 'TODAY_ALREADY_EXISTS' })
      mocks.get.mockResolvedValueOnce({ ...EXISTING_ENTRY, reflection: 'a quiet day', intensity: 4, descriptor: 'sereno', moodSlot: 2 })
    }
    if (!duplicate) mocks.post.mockResolvedValueOnce(EXISTING_ENTRY)
    await commit()
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['echoes-overview', EXISTING_ENTRY.userId])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['open-threads', EXISTING_ENTRY.userId])
  })

  it('creates with the attached thread, then invalidates the kept thread and its source extras', async () => {
    let finish!: (entry: Models.MoodEntry) => void
    mocks.post.mockImplementation(() => new Promise<Models.MoodEntry>((resolve) => { finish = resolve }))
    const saving = commit({ resuming })
    await vi.waitFor(() => expect(mocks.post).toHaveBeenCalledOnce())
    expect(createdPayload().resumesThreadId).toBe('t1')
    expect(mocks.post.mock.calls[0]![2]).toMatchObject({ params: { withCaptureHour: true } })
    expect(mocks.invalidateQueries).not.toHaveBeenCalledWith(['kept-thread', 'user-1'])
    finish(EXISTING_ENTRY)
    await saving
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['kept-thread', 'user-1'])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['day-extras', 'source-1'])
  })

  it('omits the field and invalidations after detaching', async () => {
    await commit({ resuming: null })
    expect(createdPayload()).not.toHaveProperty('resumesThreadId')
    expect(mocks.invalidateQueries).not.toHaveBeenCalledWith(['kept-thread', 'user-1'])
  })

  it('reads the detached attachment at Save even if the caller retained an earlier commit', async () => {
    let renderer!: TestRenderer.ReactTestRenderer
    await act(async () => { renderer = TestRenderer.create(createElement(Probe, { resuming })) })
    const save = captured!.commit
    act(() => renderer.update(createElement(Probe, { resuming: null })))
    await act(async () => { await save({ intensity: 3, moodWord: 'sereno', moodSlot: 2, note: 'her words' }) })
    expect(createdPayload()).not.toHaveProperty('resumesThreadId')
    expect(mocks.invalidateQueries).not.toHaveBeenCalledWith(['kept-thread', 'user-1'])
    act(() => renderer.unmount())
  })

  it('invalidates the attachment when duplicate-save recovery finds that the create already landed', async () => {
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS' })
    mocks.get.mockResolvedValue({ ...EXISTING_ENTRY, intensity: 4, moodSlot: 2, reflection: 'a quiet day' })
    await commit({ resuming })
    expect(mocks.onSameDay).not.toHaveBeenCalled()
    expect(mocks.onSave).toHaveBeenCalledOnce()
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['kept-thread', 'user-1'])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['day-extras', 'source-1'])
  })

  it('never sends an attachment with PATCH even when one was supplied', async () => {
    await commit({ existing: EXISTING_ENTRY, resuming })
    expect(mocks.post).not.toHaveBeenCalled()
    const update = mocks.updateEntryMutate.mock.calls[0]![0] as { payload: Models.UpdateMoodEntryInput }
    expect(update.payload).not.toHaveProperty('resumesThreadId')
    expect(mocks.invalidateQueries).not.toHaveBeenCalledWith(['kept-thread', 'user-1'])
  })

  it('queues the attached thread and source offline without clearing Today before it lands', async () => {
    mocks.post.mockRejectedValue({ code: 'NETWORK_ERROR', status: 0 })
    await commit({ resuming })
    expect(mocks.outboxEnqueue).toHaveBeenCalledWith(expect.objectContaining({
      payload: expect.objectContaining({ resumesThreadId: 't1' }),
      resumedThreadSourceEntryId: 'source-1',
    }))
    expect(mocks.invalidateQueries).not.toHaveBeenCalledWith(['kept-thread', 'user-1'])
  })

  it('Given a session opened with the flow, should take its anchor rather than start a read at commit', async () => {
    await commit()

    expect(mocks.readLiveCoords).not.toHaveBeenCalled()
    expect(mocks.settleAnchorSession).toHaveBeenCalledWith(1500)
  })

  it('Given the session settled on a fix, should post the entry already anchored to it', async () => {
    await commit()

    expect(createdPayload()).toMatchObject({
      weatherLat: 39.57,
      weatherLng: 2.64,
      weatherFixAgeMs: 305_000,
    })
  })

  it('Given the session carries the aged fix, should send that age untouched so the server can judge finality', async () => {
    await commit()

    expect(createdPayload().weatherFixAgeMs).toBe(305_000)
  })

  it('Given the session settled with no fix, should post without coordinates rather than block', async () => {
    mocks.settleAnchorSession.mockResolvedValue(null)

    await commit()

    expect(createdPayload().weatherLat).toBeUndefined()
    expect(createdPayload().weatherLng).toBeUndefined()
  })

  it("Given a label the session resolved, should record it as today's place", async () => {
    await commit()

    expect(mocks.writeTodayPlaceCache).toHaveBeenCalledWith(
      '2026-08-07T00:00:00.000Z',
      'user-1',
      PALMA,
    )
  })

  it('Given the geocode never named a place, should record nothing rather than a wrong label', async () => {
    mocks.anchorSessionLabel.mockResolvedValue(null)

    await commit()

    expect(mocks.writeTodayPlaceCache).not.toHaveBeenCalled()
  })

  it('Given the label is still resolving, should not hold the save waiting for it', async () => {
    mocks.anchorSessionLabel.mockReturnValue(new Promise(() => undefined))

    await commit()

    expect(mocks.post).toHaveBeenCalledTimes(1)
  })
})

type FollowUp = {
  saved: { kind: string; entryId?: string; outboxId?: string }
  anchoredAtSave: boolean
  fix: { anchor: Promise<unknown>; place: Promise<unknown> }
}

const followUp = (): FollowUp => mocks.followSessionFix.mock.calls[0]![0] as FollowUp

describe('[useEntryFlowSave] the session fix is followed after the save', () => {
  it('Given a new entry saved anchored, should hand the session fix to the follow-up against the created entry', async () => {
    await commit()

    expect(mocks.followSessionFix).toHaveBeenCalledTimes(1)
    expect(followUp().saved).toEqual({ kind: 'created', entryId: 'entry-1' })
    expect(followUp().anchoredAtSave).toBe(true)
    expect(await followUp().fix.anchor).toEqual(PALMA_ANCHOR)
    expect(await followUp().fix.place).toEqual(PALMA)
  })

  it('Given the fix had not landed by the grace, should mark the save unanchored so a late fix re-anchors it', async () => {
    mocks.settleAnchorSession.mockResolvedValue(null)

    await commit()

    expect(mocks.post).toHaveBeenCalledTimes(1)
    expect(followUp().anchoredAtSave).toBe(false)
  })

  it('Given the fix is still in flight, should not hold the save waiting for it', async () => {
    mocks.settleAnchorSession.mockResolvedValue(null)
    mocks.anchorSessionFix.mockReturnValue(new Promise(() => undefined))

    await commit()

    expect(mocks.post).toHaveBeenCalledTimes(1)
    expect(mocks.onSave).toHaveBeenCalledTimes(1)
  })

  it('Given the network is unreachable, should follow up against the queued create rather than a pending id', async () => {
    mocks.post.mockRejectedValue({ code: 'NETWORK_ERROR' })
    mocks.settleAnchorSession.mockResolvedValue(null)

    await commit()

    expect(followUp().saved).toEqual({ kind: 'queued', outboxId: 'outbox:1' })
    expect(followUp().anchoredAtSave).toBe(false)
    expect(mocks.onSave).toHaveBeenCalledTimes(1)
  })

  it('Given the network is unreachable, should not put a capture hour on the unsynced entry, so it falls back to the device hour', async () => {
    mocks.post.mockRejectedValue({ code: 'NETWORK_ERROR' })
    mocks.settleAnchorSession.mockResolvedValue(null)

    await commit()

    expect(mocks.prependJourneyEntry.mock.calls[0]![0]).not.toHaveProperty('captureLocalHour')
  })

  it("Given today's entry already exists on the server, should not follow up", async () => {
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS' })

    await commit()

    expect(mocks.followSessionFix).not.toHaveBeenCalled()
  })

  it('Given the save fails outright, should not follow up', async () => {
    mocks.post.mockRejectedValue({ code: 'INTERNAL', status: 500 })

    await commit()

    expect(mocks.followSessionFix).not.toHaveBeenCalled()
  })

  it('Given an existing entry is edited, should not follow up a session fix', async () => {
    await commit({ existing: EXISTING_ENTRY })

    expect(mocks.followSessionFix).not.toHaveBeenCalled()
  })
})

describe('[useEntryFlowSave] editing an existing entry', () => {
  it('keeps the failed offline edit in the form and reports the failure without claiming a server save', async () => {
    mocks.updateEntryMutate.mockRejectedValue({ code: 'NETWORK_ERROR' })

    await commit({ existing: EXISTING_ENTRY })

    expect(captured?.showError).toBe(true)
    expect(mocks.onError).toHaveBeenCalledTimes(1)
    expect(mocks.onSave).not.toHaveBeenCalled()
    expect(mocks.outboxEnqueue).not.toHaveBeenCalled()
  })

  it('lets the same changed edit retry after connectivity returns', async () => {
    mocks.updateEntryMutate.mockRejectedValueOnce({ code: 'NETWORK_ERROR' })
      .mockResolvedValueOnce({ ...EXISTING_ENTRY, reflection: 'a quiet day' })
    await act(async () => { TestRenderer.create(createElement(Probe, { existing: EXISTING_ENTRY })) })
    const changed = { intensity: 3, moodWord: 'sereno', moodSlot: 2, note: 'a quiet day' }

    await act(async () => { await captured?.commit(changed) })
    expect(captured?.showError).toBe(true)
    await act(async () => { await captured?.commit(changed) })

    expect(captured?.showError).toBe(false)
    expect(mocks.onSave).toHaveBeenCalledTimes(1)
    expect(mocks.updateEntryMutate).toHaveBeenCalledTimes(2)
  })
  it('Given the server flags the edited reflection, should surface the same safety concern as a new entry', async () => {
    mocks.updateEntryMutate.mockResolvedValue({ ...EXISTING_ENTRY, safetyFlag: true })
    const onSafetyConcern = vi.fn()

    await commit({ existing: EXISTING_ENTRY, onSafetyConcern })

    expect(onSafetyConcern).toHaveBeenCalledTimes(1)
  })

  it('Given the edited reflection is benign, should not surface a safety concern', async () => {
    mocks.updateEntryMutate.mockResolvedValue({ ...EXISTING_ENTRY })
    const onSafetyConcern = vi.fn()

    await commit({ existing: EXISTING_ENTRY, onSafetyConcern })

    expect(onSafetyConcern).not.toHaveBeenCalled()
  })
})

describe('[useEntryFlowSave] the ephemeris is degraded', () => {
  const DEGRADED_SKY = {
    moonPhase: { phase: 'new', illumination: 0, age: 0, waxing: true },
    sun: {},
    moon: {},
    degraded: true,
  }

  it('Given getSky reports degraded, should create the entry without a fabricated moon phase', async () => {
    mocks.getSky.mockReturnValue(DEGRADED_SKY)

    await commit()

    expect(createdPayload().moonPhase).toBeNull()
  })

  it('Given getSky reports healthy, should still send the real moon phase', async () => {
    await commit()

    expect(createdPayload().moonPhase).toEqual({ phase: 'full', illumination: 1 })
  })

  it('Given getSky reports degraded and the network is unreachable, should queue the offline entry without a fabricated moon phase', async () => {
    mocks.getSky.mockReturnValue(DEGRADED_SKY)
    mocks.post.mockRejectedValue({ code: 'NETWORK_ERROR' })

    await commit()

    expect(mocks.outboxEnqueue).toHaveBeenCalledTimes(1)
    const queuedItem = mocks.outboxEnqueue.mock.calls[0]![0] as {
      payload: Models.CreateMoodEntryInput
    }
    expect(queuedItem.payload.moonPhase).toBeNull()
  })
})

const PENDING_ENTRY: Models.MoodEntry = {
  id: 'pending:1',
  userId: 'user-1',
  intensity: 2,
  moodSlot: 1,
  descriptor: 'inquieto',
  reflection: 'still forming',
  capturedAt: '2026-08-07T09:00:00.000Z',
  weather: null,
  moonPhase: null,
  createdAt: '2026-08-07T09:00:00.000Z',
  updatedAt: '2026-08-07T09:00:00.000Z',
}

const QUEUED_ITEM = {
  id: 'outbox:1',
  userId: 'user-1',
  kind: 'mood-create' as const,
  clientEntryId: PENDING_ENTRY.id,
  payload: {
    intensity: PENDING_ENTRY.intensity,
    moodSlot: PENDING_ENTRY.moodSlot,
    descriptor: PENDING_ENTRY.descriptor,
    reflection: PENDING_ENTRY.reflection,
    capturedAt: PENDING_ENTRY.capturedAt,
    moonPhase: null,
  },
  params: { from: '2026-08-07T00:00:00.000Z', to: '2026-08-08T00:00:00.000Z' },
  createdAt: PENDING_ENTRY.createdAt,
}

const RECONCILED_ENTRY: Models.MoodEntry = {
  ...PENDING_ENTRY,
  id: 'entry-real-1',
}

describe('[useEntryFlowSave] editing a pending entry', () => {
  it('Given the pending create is still queued, should edit it locally rather than call the network', async () => {
    mocks.outboxAll.mockReturnValue([QUEUED_ITEM])

    await commit({ existing: PENDING_ENTRY })

    expect(mocks.outboxUpdateById).toHaveBeenCalledWith(
      QUEUED_ITEM.id,
      expect.objectContaining({
        payload: expect.objectContaining({
          intensity: 4,
          descriptor: 'sereno',
          reflection: 'a quiet day',
        }),
      }),
    )
    expect(mocks.updateEntryMutate).not.toHaveBeenCalled()
    expect(mocks.post).not.toHaveBeenCalled()
    expect(mocks.replaceJourneyEntry).toHaveBeenCalledWith(
      PENDING_ENTRY.id,
      expect.objectContaining({ id: PENDING_ENTRY.id }),
    )
  })

  it('Given the outbox drained mid-compose and the reconcile already wrote the real entry, should PATCH the real id rather than duplicate the row', async () => {
    mocks.outboxAll.mockReturnValue([])
    mocks.readTodayEntryCache.mockReturnValue(RECONCILED_ENTRY)

    await commit({ existing: PENDING_ENTRY })

    expect(mocks.updateEntryMutate).toHaveBeenCalledWith(
      expect.objectContaining({ id: RECONCILED_ENTRY.id }),
    )
    expect(mocks.post).not.toHaveBeenCalled()
    expect(mocks.prependJourneyEntry).not.toHaveBeenCalled()
  })

  it('Given the outbox drained mid-compose and no reconciled entry is cached yet, should fall back to create rather than silently drop the edit', async () => {
    mocks.outboxAll.mockReturnValue([])
    mocks.readTodayEntryCache.mockReturnValue(null)

    await commit({ existing: PENDING_ENTRY })

    expect(mocks.updateEntryMutate).not.toHaveBeenCalled()
    expect(mocks.post).toHaveBeenCalledTimes(1)
  })
})

describe('[useEntryFlowSave] Apple Health', () => {
  it('Given a new entry the server acknowledged, should hand the created entry to Health', async () => {
    mocks.post.mockResolvedValue({ id: 'entry-9' })

    await commit()

    expect(mocks.recordMomentToHealth).toHaveBeenCalledWith({ id: 'entry-9' })
  })

  it('Given an existing entry is edited, should hand the updated entry to Health', async () => {
    mocks.updateEntryMutate.mockResolvedValue({ ...EXISTING_ENTRY, intensity: 2 })

    await commit({ existing: EXISTING_ENTRY })

    expect(mocks.recordMomentToHealth).toHaveBeenCalledWith({ ...EXISTING_ENTRY, intensity: 2 })
  })

  it('Given the network is unreachable and the entry is only queued, should not hand anything to Health', async () => {
    mocks.post.mockRejectedValue({ code: 'NETWORK_ERROR' })

    await commit()

    expect(mocks.recordMomentToHealth).not.toHaveBeenCalled()
  })

  it('Given the person never chose a word slot, should not hand a server-derived slot to Health', async () => {
    await act(async () => {
      TestRenderer.create(createElement(Probe, {}))
    })
    await act(async () => {
      await captured?.commit({ intensity: 3, moodWord: 'calm', moodSlot: undefined, note: '' })
    })

    expect(mocks.post).toHaveBeenCalledTimes(1)
    expect(mocks.recordMomentToHealth).not.toHaveBeenCalled()
  })
})

describe('[useEntryFlowSave] the day page receives what was saved', () => {
  it('Given a new entry the server created, should hand that entry on', async () => {
    mocks.post.mockResolvedValue({ ...EXISTING_ENTRY, id: 'entry-9' })

    await commit()

    expect(mocks.onSave).toHaveBeenCalledWith(expect.objectContaining({ id: 'entry-9' }))
  })

  it('Given an edit, should hand on the updated entry', async () => {
    mocks.updateEntryMutate.mockResolvedValue({ ...EXISTING_ENTRY, reflection: 'a quiet day' })

    await commit({ existing: EXISTING_ENTRY })

    expect(mocks.onSave).toHaveBeenCalledWith(expect.objectContaining({ reflection: 'a quiet day' }))
  })

  it('Given no connection, should hand on the entry kept on the phone, with its pending id and place', async () => {
    mocks.post.mockRejectedValue({ code: 'NETWORK_ERROR' })
    mocks.settleAnchorPlace.mockResolvedValue(PALMA)

    await commit()

    const kept = mocks.onSave.mock.calls[0]![0] as Models.MoodEntry
    expect(kept.id.startsWith('pending:')).toBe(true)
    expect(kept.reflection).toBe('a quiet day')
    expect(kept.placeLabel).toBe('Palma')
  })

  it("Given today's entry already on the server, should hand today's entry to the composer rather than close on an empty save", async () => {
    const today = { ...EXISTING_ENTRY, reflection: 'lo de esta mañana' }
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS' })
    mocks.get.mockResolvedValue(today)

    await commit()

    expect(mocks.get).toHaveBeenCalledWith('/mood-entries/today', {
      params: { from: '2026-08-07T00:00:00.000Z', to: '2026-08-08T00:00:00.000Z' },
    })
    expect(mocks.onSameDay).toHaveBeenCalledWith(today)
    expect(mocks.onSave).not.toHaveBeenCalled()
    expect(mocks.onError).not.toHaveBeenCalled()
  })

  it("Given today's entry already on the server and it cannot be fetched, should keep the words and show the save error so Save retries", async () => {
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS' })
    mocks.get.mockRejectedValue({ code: 'NETWORK_ERROR' })

    await commit()

    expect(mocks.onSave).not.toHaveBeenCalled()
    expect(mocks.onSameDay).not.toHaveBeenCalled()
    expect(mocks.onError).toHaveBeenCalledTimes(1)
    expect(captured?.showError).toBe(true)

    mocks.get.mockResolvedValue(EXISTING_ENTRY)
    await act(async () => {
      await captured?.commit({ intensity: 3, moodWord: 'sereno', moodSlot: 2, note: 'a quiet day' })
    })

    expect(mocks.post).toHaveBeenCalledTimes(2)
    expect(mocks.onSameDay).toHaveBeenCalledWith(EXISTING_ENTRY)
  })

  it('Given the exact save already on the server, should finish as saved and record the moment once', async () => {
    const today = { ...EXISTING_ENTRY, reflection: 'a  quiet day\n', intensity: 4, moodSlot: 2 }
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS' })
    mocks.get.mockResolvedValue(today)

    await commit()

    expect(mocks.onSameDay).not.toHaveBeenCalled()
    expect(mocks.onSave).toHaveBeenCalledWith(today)
    expect(mocks.recordMomentToHealth).toHaveBeenCalledTimes(1)
    expect(mocks.recordMomentToHealth).toHaveBeenCalledWith(today)
  })

  it('Given the exact save already on the server and flagged by it, should still raise the support offer', async () => {
    const onSafetyConcern = vi.fn()
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS' })
    mocks.get.mockResolvedValue({ ...EXISTING_ENTRY, reflection: 'a quiet day', intensity: 4, moodSlot: 2, safetyFlag: true })

    await commit({ onSafetyConcern })

    expect(onSafetyConcern).toHaveBeenCalledTimes(1)
  })

  it('Given a one-word note the saved entry merely contains, should join it where she can see it rather than close as saved', async () => {
    const today = { ...EXISTING_ENTRY, reflection: 'Estoy bien hoy.', intensity: 4, moodSlot: 2 }
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS' })
    mocks.get.mockResolvedValue(today)

    await commit({}, 'bien')

    expect(mocks.onSameDay).toHaveBeenCalledWith(today)
    expect(mocks.onSave).not.toHaveBeenCalled()
  })

  it('Given the same words saved under another mood, should join so her new mood is not dropped', async () => {
    const today = { ...EXISTING_ENTRY, reflection: 'a quiet day', intensity: 4, moodSlot: 0 }
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS' })
    mocks.get.mockResolvedValue(today)

    await commit()

    expect(mocks.onSameDay).toHaveBeenCalledWith(today)
    expect(mocks.onSave).not.toHaveBeenCalled()
  })

  it('Given the same words saved at another intensity, should join so her new intensity is not dropped', async () => {
    const today = { ...EXISTING_ENTRY, reflection: 'a quiet day', intensity: 2, moodSlot: 2 }
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS' })
    mocks.get.mockResolvedValue(today)

    await commit()

    expect(mocks.onSameDay).toHaveBeenCalledWith(today)
  })

  it("Given no words on a save that meets today's entry, should still hand today's entry to the composer", async () => {
    mocks.post.mockRejectedValue({ code: 'TODAY_ALREADY_EXISTS' })
    mocks.get.mockResolvedValue(EXISTING_ENTRY)

    await commit({}, '  ')

    expect(mocks.onSameDay).toHaveBeenCalledWith(EXISTING_ENTRY)
    expect(mocks.onSave).not.toHaveBeenCalled()
  })
})

describe('[useEntryFlowSave] a page longer than the limit', () => {
  it('Given more words than one page holds, should send nothing rather than a cut copy', async () => {
    await commit({}, 'x'.repeat(REFLECTION_MAX_LENGTH + 1))
    await commit({ existing: EXISTING_ENTRY }, 'x'.repeat(REFLECTION_MAX_LENGTH + 1))

    expect(mocks.post).not.toHaveBeenCalled()
    expect(mocks.updateEntryMutate).not.toHaveBeenCalled()
    expect(mocks.onSave).not.toHaveBeenCalled()
  })

  it('Given a page exactly at the limit, should send every word', async () => {
    await commit({}, 'x'.repeat(REFLECTION_MAX_LENGTH))

    expect(createdPayload().reflection).toHaveLength(REFLECTION_MAX_LENGTH)
  })
})

describe('[useEntryFlowSave] an edit refused because its day has closed', () => {
  const LOCKED = { code: 'PAST_ENTRY_LOCKED', status: 403 }

  it('Given the server refuses the edit for its day, should keep her words on that day and close without an error', async () => {
    mocks.updateEntryMutate.mockRejectedValue(LOCKED)

    await commit({ existing: EXISTING_ENTRY, carried: ['outbox:1'] }, 'a quiet morning, and the sea')

    expect(mocks.setAsideEditedPage).toHaveBeenCalledWith({
      entry: EXISTING_ENTRY,
      note: 'a quiet morning, and the sea',
      moment: { intensity: 4, descriptor: 'sereno', moodSlot: 2 },
      carried: ['outbox:1'],
    })
    expect(mocks.onSetAside).toHaveBeenCalledWith('kept')
    expect(mocks.onSetAside).toHaveBeenCalledTimes(1)
    expect(mocks.onError).not.toHaveBeenCalled()
    expect(mocks.post).not.toHaveBeenCalled()
    expect(captured?.showError).toBe(false)
  })

  it('Given her words cannot be kept aside, should show the save error rather than close on them', async () => {
    mocks.updateEntryMutate.mockRejectedValue(LOCKED)
    mocks.setAsideEditedPage.mockResolvedValue('not-stored')

    await commit({ existing: EXISTING_ENTRY }, 'a quiet morning, and the sea')

    expect(mocks.onSetAside).not.toHaveBeenCalled()
    expect(mocks.onError).toHaveBeenCalledTimes(1)
    expect(captured?.showError).toBe(true)
  })

  it('Given the refused edit brought no new words, should close and say the day has ended rather than ask her to try again', async () => {
    mocks.updateEntryMutate.mockRejectedValue(LOCKED)
    mocks.setAsideEditedPage.mockResolvedValue('nothing-new')

    await commit({ existing: EXISTING_ENTRY }, EXISTING_ENTRY.reflection)

    expect(mocks.onSetAside).toHaveBeenCalledWith('nothing-new')
    expect(mocks.onError).not.toHaveBeenCalled()
    expect(captured?.showError).toBe(false)
  })

  it('Given any other refusal of the edit, should show the save error and set nothing aside', async () => {
    mocks.updateEntryMutate.mockRejectedValue({ code: 'FORBIDDEN', status: 403 })

    await commit({ existing: EXISTING_ENTRY })

    expect(mocks.setAsideEditedPage).not.toHaveBeenCalled()
    expect(mocks.onError).toHaveBeenCalledTimes(1)
  })
})

describe('[useEntryFlowSave] the save is in flight from the first tap', () => {
  it('Given the place still settling before the entry is sent, should already count as saving', async () => {
    let settle: (anchor: null) => void = () => {}
    mocks.settleAnchorSession.mockImplementation(() => new Promise<null>((resolve) => { settle = resolve }))
    await act(async () => {
      TestRenderer.create(createElement(Probe, {}))
    })

    let saving: Promise<void> = Promise.resolve()
    await act(async () => {
      saving = captured?.commit({ intensity: 3, moodWord: 'sereno', moodSlot: 2, note: 'a quiet day' }) ?? saving
    })
    expect(captured?.isPending).toBe(true)

    await act(async () => {
      settle(null)
      await saving
    })
    expect(captured?.isPending).toBe(false)
    expect(mocks.post).toHaveBeenCalledTimes(1)
  })
})

describe('[useEntryFlowSave] the reading wait starts when the person saves', () => {
  const SAVED_AT = new Date('2026-08-07T21:40:00.000Z')
  const SERVER_LATENCY_MS = 3_000

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(SAVED_AT)
    clearReadingWaitClock()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a create that lands, should start the wait under the server id at the moment of saving, before the day page opens', async () => {
    mocks.post.mockImplementation(async () => {
      vi.setSystemTime(SAVED_AT.getTime() + SERVER_LATENCY_MS)
      return { ...EXISTING_ENTRY, id: 'entry-new' }
    })
    let startedWhenPageOpened: number | undefined
    mocks.onSave.mockImplementation((entry: Models.MoodEntry) => {
      startedWhenPageOpened = readingRequestedAt(entry.id)
    })
    await commit()
    expect(mocks.onSave).toHaveBeenCalledWith(expect.objectContaining({ id: 'entry-new' }))
    expect(startedWhenPageOpened).toBe(SAVED_AT.getTime())
  })

  it('Given a create recovered as the same save already on the server, should start the wait under that entry', async () => {
    mocks.post.mockRejectedValueOnce({ code: 'TODAY_ALREADY_EXISTS' })
    mocks.get.mockResolvedValueOnce({ ...EXISTING_ENTRY, reflection: 'a quiet day', intensity: 4, descriptor: 'sereno', moodSlot: 2 })
    await commit()
    expect(mocks.onSave).toHaveBeenCalledWith(expect.objectContaining({ id: EXISTING_ENTRY.id }))
    expect(readingRequestedAt(EXISTING_ENTRY.id)).toBe(SAVED_AT.getTime())
  })

  it('Given a create queued offline, should start no wait, since the reading is only requested when the server receives it', async () => {
    mocks.post.mockRejectedValue({ code: 'NETWORK_ERROR', status: 0 })
    await commit()
    expect(mocks.onSave).toHaveBeenCalledWith(expect.objectContaining({ id: 'pending:1' }))
    expect(readingRequestedAt('pending:1')).toBeUndefined()
  })
})
