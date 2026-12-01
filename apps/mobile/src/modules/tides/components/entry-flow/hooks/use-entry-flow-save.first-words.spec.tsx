import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  invalidateQueries: vi.fn(),
  signalInsightReconcile: vi.fn(),
  updateEntryMutate: vi.fn(),
  onSave: vi.fn(),
  onError: vi.fn(),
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
  invalidateQueries: (...args: unknown[]) => mocks.invalidateQueries(...args),
  setQueryData: () => {},
  useMutation: ({ mutationFn }: { mutationFn: (input: unknown) => Promise<unknown> }) => ({
    mutate: mutationFn,
    isPending: false,
  }),
}))

vi.mock('../../../../../core/services/auth', () => ({
  apiClient: { post: vi.fn(), get: vi.fn() },
  useAuth: () => ({ user: { id: 'user-1' } }),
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
  getLocalDayRange: () => ({ from: '2026-10-26T00:00:00.000Z', to: '2026-10-27T00:00:00.000Z' }),
}))
vi.mock('../../../hooks/use-today-entry-cache', () => ({
  readTodayEntryCache: () => null,
  writeTodayEntryCache: () => {},
  writeTodayPlaceCache: () => {},
}))
vi.mock('../../../hooks/weekly-reflection-signal', () => ({ signalWeeklyReflectionMayBeDue: () => {} }))
vi.mock('../../../hooks/insight-reconcile-signal', () => ({
  signalInsightReconcile: (...args: unknown[]) => mocks.signalInsightReconcile(...args),
}))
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

const FIRST_WORDS = 'Hoy pesa la reunión de los jueves.'

const MOOD_ONLY: Models.MoodEntry = {
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'sereno',
  reflection: '',
  capturedAt: '2026-10-26T09:00:00.000Z',
  weather: null,
  moonPhase: null,
  moonSign: null,
  createdAt: '2026-10-26T09:00:00.000Z',
  updatedAt: '2026-10-26T09:00:00.000Z',
}

let captured: ReturnType<typeof useEntryFlowSave> | null = null

type ProbeProps = {
  existing: Models.MoodEntry
  onSafetyConcern?: () => void
}

const Probe = ({ existing, onSafetyConcern }: ProbeProps) => {
  captured = useEntryFlowSave({
    existing,
    onSave: mocks.onSave,
    onSameDay: () => {},
    onError: mocks.onError,
    onSafetyConcern,
  })
  return null
}

const addWords = async (props: ProbeProps, note: string): Promise<void> => {
  await act(async () => {
    TestRenderer.create(createElement(Probe, props))
  })
  await act(async () => {
    await captured?.commit({ intensity: 2, moodWord: 'sereno', moodSlot: 2, note })
  })
}

const readingCalls = (): unknown[][] =>
  mocks.invalidateQueries.mock.calls.filter(([key]) => Array.isArray(key) && key[0] === 'insight')

describe('[useEntryFlowSave] D.9: first words on a mood-only entry', () => {
  beforeEach(() => {
    captured = null
    mocks.invalidateQueries.mockReset()
    mocks.signalInsightReconcile.mockReset()
    mocks.updateEntryMutate.mockReset()
    mocks.onSave.mockReset()
    mocks.onError.mockReset()
  })

  it('Given a mood-only entry given its first words, should drop the wordless reading and wait for the new one', async () => {
    mocks.updateEntryMutate.mockResolvedValue({ ...MOOD_ONLY, reflection: FIRST_WORDS })

    await addWords({ existing: MOOD_ONLY }, FIRST_WORDS)

    expect(readingCalls()).toEqual([[['insight', 'entry-1']]])
    expect(mocks.signalInsightReconcile).toHaveBeenCalledWith('entry-1')
    expect(mocks.onSave).toHaveBeenCalledWith(expect.objectContaining({ reflection: FIRST_WORDS }))
  })

  it('Given a mood-only entry whose blank was only spaces, should still count the words as its first', async () => {
    mocks.updateEntryMutate.mockResolvedValue({ ...MOOD_ONLY, reflection: FIRST_WORDS })

    await addWords({ existing: { ...MOOD_ONLY, reflection: '  \n' } }, FIRST_WORDS)

    expect(mocks.signalInsightReconcile).toHaveBeenCalledWith('entry-1')
  })

  it('Given an entry that already had words, should leave its reading in place, as the server keeps it', async () => {
    const written = { ...MOOD_ONLY, reflection: 'Ya escribí algo.' }
    mocks.updateEntryMutate.mockResolvedValue({ ...written, reflection: `${written.reflection} ${FIRST_WORDS}` })

    await addWords({ existing: written }, `${written.reflection} ${FIRST_WORDS}`)

    expect(readingCalls()).toEqual([])
    expect(mocks.signalInsightReconcile).not.toHaveBeenCalled()
  })

  it('Given a mood-only entry edited without words, should not ask for a reading', async () => {
    mocks.updateEntryMutate.mockResolvedValue({ ...MOOD_ONLY, intensity: 2 })

    await addWords({ existing: MOOD_ONLY }, '')

    expect(readingCalls()).toEqual([])
    expect(mocks.signalInsightReconcile).not.toHaveBeenCalled()
  })

  it('Given first words the server flags, should raise the support offer as a flagged create does', async () => {
    mocks.updateEntryMutate.mockResolvedValue({ ...MOOD_ONLY, reflection: FIRST_WORDS, safetyFlag: true })
    const onSafetyConcern = vi.fn()

    await addWords({ existing: MOOD_ONLY, onSafetyConcern }, FIRST_WORDS)

    expect(onSafetyConcern).toHaveBeenCalledTimes(1)
    expect(mocks.onSave).toHaveBeenCalledWith(expect.objectContaining({ safetyFlag: true }))
  })

  it('Given first words the server does not flag, should not raise the support offer', async () => {
    mocks.updateEntryMutate.mockResolvedValue({ ...MOOD_ONLY, reflection: FIRST_WORDS, safetyFlag: false })
    const onSafetyConcern = vi.fn()

    await addWords({ existing: MOOD_ONLY, onSafetyConcern }, FIRST_WORDS)

    expect(onSafetyConcern).not.toHaveBeenCalled()
  })
})
