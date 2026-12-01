import { FormatRegistry } from '@sinclair/typebox'
import { Prisma } from '@prisma/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))

const spies = vi.hoisted(() => ({
  dreamGetUnique: vi.fn(),
  dreamCreate: vi.fn(),
  screenSelfHarm: vi.fn(),
  enqueue: vi.fn(),
  dispatchInsight: vi.fn(),
  extractMemoryFact: vi.fn(),
  recordMemoryFact: vi.fn(),
  getMemoryExtraction: vi.fn(),
  callAi: vi.fn(),
  callAiRaw: vi.fn(),
  fetch: vi.fn(),
}))

vi.mock('../repositories/dream-entry.repository', () => ({
  DreamEntryInclude: {},
  DreamEntryRepository: class {
    getUnique = spies.dreamGetUnique
    create = spies.dreamCreate
  },
}))

vi.mock('../../../services/ai/moderation-client', () => ({
  screenSelfHarm: spies.screenSelfHarm,
}))

vi.mock('../../../services/ai/ai-client', () => ({
  isAiConfigured: () => true,
  callAi: spies.callAi,
  callAiRaw: spies.callAiRaw,
}))

vi.mock('../../../services/ai/get-memory-extraction', () => ({
  getMemoryExtraction: spies.getMemoryExtraction,
}))

vi.mock('../../../services/dispatch-queue/dispatch-queue', () => ({
  enqueue: spies.enqueue,
}))

vi.mock('../../insights/use-cases/dispatch-insight.use-case', () => ({
  DispatchInsightUseCase: class {
    execute = spies.dispatchInsight
  },
}))

vi.mock('../../insights/use-cases/_memory-fact', () => ({
  extractMemoryFact: spies.extractMemoryFact,
  recordMemoryFact: spies.recordMemoryFact,
}))

import { dayKeyFromRange, resolveDayRange } from '../../mood-entry/use-cases/_resolve-day-range'
import { CreateDreamEntryUseCase } from './create-dream-entry.use-case'

const NOW = new Date('2026-10-09T07:30:00.000Z')
const MADRID_DAY = { from: '2026-10-08T22:00:00.000Z', to: '2026-10-09T22:00:00.000Z' }

const PAYLOAD = {
  moodSlot: 3,
  descriptor: 'calm',
  text: 'I am standing in a house I do not know and every door opens onto the sea',
  capturedAt: '2026-10-09T07:29:00.000Z',
}

const storedRow = (data: Record<string, unknown>) => ({
  id: 'dream-1',
  userId: 'user-1',
  localDayKey: data.localDayKey,
  capturedAt: data.capturedAt,
  moodSlot: data.moodSlot,
  descriptor: data.descriptor,
  text: data.text,
  createdAt: NOW,
  updatedAt: NOW,
})

describe('[CreateDreamEntryUseCase]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    vi.stubGlobal('fetch', spies.fetch)
    for (const spy of Object.values(spies)) spy.mockReset()
    spies.dreamGetUnique.mockResolvedValue(null)
    spies.dreamCreate.mockImplementation(async ({ data }: { data: Record<string, unknown> }) =>
      storedRow(data),
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('Given a dream, should keep it under the day key a mood entry would get for the same window', async () => {
    const dream = await new CreateDreamEntryUseCase().execute('user-1', PAYLOAD, MADRID_DAY)

    const moodEntryDayKey = dayKeyFromRange(resolveDayRange(MADRID_DAY))
    expect(dream.localDayKey).toBe(moodEntryDayKey)
    expect(dream.localDayKey).toBe('2026-10-09')
    expect(spies.dreamCreate.mock.calls[0]?.[0]).toMatchObject({
      data: {
        localDayKey: '2026-10-09',
        moodSlot: 3,
        descriptor: 'calm',
        text: PAYLOAD.text,
        user: { connect: { id: 'user-1' } },
      },
    })
  })

  it('Given a body carrying an intensity or a place, should store only what a dream holds', async () => {
    await new CreateDreamEntryUseCase().execute(
      'user-1',
      { ...PAYLOAD, intensity: 4, placeLabel: 'Barcelona' } as typeof PAYLOAD,
      MADRID_DAY,
    )

    expect(Object.keys(spies.dreamCreate.mock.calls[0]?.[0].data).sort()).toEqual([
      'capturedAt',
      'descriptor',
      'localDayKey',
      'moodSlot',
      'text',
      'user',
    ])
  })

  it('Given a dream save, should call no AI, no moderation, no insight dispatch and no memory extraction', async () => {
    await new CreateDreamEntryUseCase().execute('user-1', PAYLOAD, MADRID_DAY)
    await vi.runAllTimersAsync()

    expect(spies.screenSelfHarm).not.toHaveBeenCalled()
    expect(spies.callAi).not.toHaveBeenCalled()
    expect(spies.callAiRaw).not.toHaveBeenCalled()
    expect(spies.enqueue).not.toHaveBeenCalled()
    expect(spies.dispatchInsight).not.toHaveBeenCalled()
    expect(spies.extractMemoryFact).not.toHaveBeenCalled()
    expect(spies.recordMemoryFact).not.toHaveBeenCalled()
    expect(spies.getMemoryExtraction).not.toHaveBeenCalled()
  })

  it('Given a dream save, should make no network call of any kind', async () => {
    await new CreateDreamEntryUseCase().execute('user-1', PAYLOAD, MADRID_DAY)
    await vi.runAllTimersAsync()

    expect(spies.fetch).not.toHaveBeenCalled()
  })

  it('Given a dream already kept for that day, should refuse a second one without writing', async () => {
    spies.dreamGetUnique.mockResolvedValue(storedRow({ ...PAYLOAD, localDayKey: '2026-10-09' }))

    await expect(
      new CreateDreamEntryUseCase().execute('user-1', PAYLOAD, MADRID_DAY),
    ).rejects.toMatchObject({ code: 'DREAM_ALREADY_EXISTS', statusCode: 409 })
    expect(spies.dreamGetUnique).toHaveBeenCalledWith({
      where: { userId_localDayKey: { userId: 'user-1', localDayKey: '2026-10-09' } },
    })
    expect(spies.dreamCreate).not.toHaveBeenCalled()
  })

  it('Given two saves racing past the check, should answer the loser with the same refusal', async () => {
    spies.dreamCreate.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '5.22.0',
      }),
    )

    await expect(
      new CreateDreamEntryUseCase().execute('user-1', PAYLOAD, MADRID_DAY),
    ).rejects.toMatchObject({ code: 'DREAM_ALREADY_EXISTS', statusCode: 409 })
  })

  it('Given only whitespace, should refuse it — the text is the dream', async () => {
    await expect(
      new CreateDreamEntryUseCase().execute('user-1', { ...PAYLOAD, text: '   \n ' }, MADRID_DAY),
    ).rejects.toMatchObject({ code: 'EMPTY_DREAM', statusCode: 400 })
    expect(spies.dreamCreate).not.toHaveBeenCalled()
  })

  it('Given a capture instant outside the posted day, should refuse it as a mood entry would', async () => {
    await expect(
      new CreateDreamEntryUseCase().execute(
        'user-1',
        { ...PAYLOAD, capturedAt: '2026-10-07T12:00:00.000Z' },
        MADRID_DAY,
      ),
    ).rejects.toMatchObject({ code: 'CAPTURED_AT_OUTSIDE_RANGE' })
  })
})
