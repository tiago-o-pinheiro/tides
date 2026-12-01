import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'

const moodGetUniqueMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const getMindsetMock = vi.fn()
const assembleMemoryContextMock = vi.fn()
const renderedThreadPhrasesMock = vi.fn()
const memoryRecordMock = vi.fn()
const dispatchWeeklyExecuteMock = vi.fn()
const getMemoryExtractionMock = vi.fn()
const dispatchPatternExecuteMock = vi.fn()
const recordEntryLabelsMock = vi.fn()

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = moodGetUniqueMock
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUniqueMock
  },
}))

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    create = insightCreateMock
  },
}))

vi.mock('../../day-page/use-cases/label-aware-fact', () => ({
  loadKnownNames: vi.fn(async () => ['Marta']),
  labelledFactOf: vi.fn((fact: object) => ({ ...fact, extractionVersion: 'v2' })),
}))

vi.mock('../../day-page/use-cases/record-entry-labels', () => ({
  recordEntryLabels: recordEntryLabelsMock,
}))

vi.mock('../repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    recordWithoutRemovedThemes = memoryRecordMock
  },
}))

vi.mock('../../../services/ai/get-memory-extraction', () => ({
  getMemoryExtraction: getMemoryExtractionMock,
}))

vi.mock('./assemble-memory-context', () => ({
  assembleMemoryContext: assembleMemoryContextMock,
  renderedThreadPhrases: renderedThreadPhrasesMock,
}))

vi.mock('./_ai-retry', () => ({
  getInsightWithRetry: getInsightWithRetryMock,
  getAiResultWithRetry: (_label: string, attemptCall: () => Promise<unknown>) => attemptCall(),
}))

vi.mock('../../../services/ai/get-mindset', () => ({
  getMindset: getMindsetMock,
}))

vi.mock('../../../services/ai/canned-fallback', () => ({
  buildCannedFallback: () => ({ title: 'canned title', body: 'canned body' }),
}))

vi.mock('../../../services/ai/mindset-fallback', () => ({
  buildMindsetFallback: () => ({ title: 'canned mindset', body: 'canned mindset body' }),
}))

vi.mock('./dispatch-pattern-if-due.use-case', async () => ({
  ...(await vi.importActual<typeof import('./dispatch-pattern-if-due.use-case')>(
    './dispatch-pattern-if-due.use-case',
  )),
  DispatchPatternIfDueUseCase: class {
    execute = dispatchPatternExecuteMock
  },
}))

vi.mock('./dispatch-weekly-if-due.use-case', () => ({
  DispatchWeeklyIfDueUseCase: class {
    execute = dispatchWeeklyExecuteMock
  },
}))

const { DispatchInsightUseCase } = await import('./dispatch-insight.use-case')

const ENTRY = {
  id: 'entry-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'sereno',
  reflection: 'the day settled early',
  capturedAt: new Date('2026-08-14T19:00:00.000Z'),
  moonPhase: { phase: 'waxing-crescent', illumination: 0.3 },
  astroSnapshot: null,
  weatherSnapshot: null,
}

const FREE_USER = { language: 'en', isPremium: false, trialEndsAt: null }
const PREMIUM_USER = { language: 'en', isPremium: true, trialEndsAt: null }
const TRIALING_USER = {
  language: 'en',
  isPremium: false,
  trialEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
}

const dispatch = async (
  kind: 'reflection' | 'mindset' = 'reflection',
  log?: FastifyBaseLogger,
): Promise<void> => {
  await new DispatchInsightUseCase().execute({
    moodEntryId: 'entry-1',
    userId: 'user-1',
    kind,
    log,
  })
}

beforeEach(() => {
  moodGetUniqueMock.mockReset().mockResolvedValue(ENTRY)
  userGetUniqueMock.mockReset()
  insightCreateMock.mockReset().mockResolvedValue({ id: 'insight-1' })
  getInsightWithRetryMock.mockReset().mockResolvedValue({ title: 'ai title', body: 'ai body' })
  getMindsetMock.mockReset().mockResolvedValue({ title: 'ai mindset', body: 'ai mindset body' })
  assembleMemoryContextMock.mockReset().mockResolvedValue({ openThreads: [] })
  renderedThreadPhrasesMock.mockReset().mockReturnValue([])
  memoryRecordMock.mockReset().mockImplementation(async (fact: unknown) => fact)
  dispatchWeeklyExecuteMock.mockReset().mockResolvedValue(undefined)
  dispatchPatternExecuteMock.mockReset().mockResolvedValue(undefined)
  getMemoryExtractionMock.mockReset().mockResolvedValue({
    keywords: ['the day'],
    moodSignal: 'steady-and-quiet',
    themes: ['time-and-pace'],
    openThread: null,
  })
})

describe('[DispatchInsightUseCase] memory — the standalone extractor is the routine path', () => {
  it('Given a free user (reflection), should read no earlier threads, spend no extraction call and record nothing', async () => {
    userGetUniqueMock.mockResolvedValue(FREE_USER)

    await dispatch('reflection')

    expect(assembleMemoryContextMock).not.toHaveBeenCalled()
    expect(getMemoryExtractionMock).not.toHaveBeenCalled()
    expect(memoryRecordMock).not.toHaveBeenCalled()
  })

  it('Given a free user (mindset), should spend no extraction call and record nothing', async () => {
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })
    userGetUniqueMock.mockResolvedValue(FREE_USER)

    await dispatch('mindset')

    expect(getMemoryExtractionMock).not.toHaveBeenCalled()
    expect(memoryRecordMock).not.toHaveBeenCalled()
  })

  it('Given a premium daily dispatch, should send the prose call no rider request and never inject a memory block', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)

    await dispatch('reflection')

    const dailyInput = getInsightWithRetryMock.mock.calls[0]![0] as Record<string, unknown>
    expect('memory' in dailyInput).toBe(false)
  })

  it('Given a premium mindset dispatch, should send the prose call no rider request and never inject a memory block', async () => {
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)

    await dispatch('mindset')

    const mindsetInput = getMindsetMock.mock.calls[0]![0] as Record<string, unknown>
    expect('memory' in mindsetInput).toBe(false)
  })

  it('Given a free user, should send the prose call no rider request', async () => {
    userGetUniqueMock.mockResolvedValue(FREE_USER)

    await dispatch('reflection')

    const dailyInput = getInsightWithRetryMock.mock.calls[0]![0] as Record<string, unknown>
    expect('memory' in dailyInput).toBe(false)
  })

  it('Given a prose response carrying its own memory block, should store the extractor\'s fact and never the prose block', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    getInsightWithRetryMock.mockResolvedValue({
      title: 'ai title',
      body: 'ai body',
      memory: {
        keywords: ['from the prose call'],
        moodSignal: 'heavy-and-rising',
        themes: ['change', 'responsibility', 'self-expression'],
        openThread: { label: 'a prose thread', feeling: 'heavy' },
      },
    })

    await dispatch('reflection')

    expect(memoryRecordMock).toHaveBeenCalledTimes(1)
    expect(memoryRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({
        keywords: ['the day'],
        moodSignal: 'steady-and-quiet',
        themes: ['time-and-pace'],
        openThread: null,
      }),
    )
  })

  it('Given a mindset prose response carrying its own memory block, should store the extractor\'s moodSignal and never the prose block', async () => {
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    getMindsetMock.mockResolvedValue({
      title: 'ai mindset',
      body: 'ai mindset body',
      memory: { keywords: [], moodSignal: 'heavy-and-rising', themes: [], openThread: null },
    })

    await dispatch('mindset')

    expect(memoryRecordMock).toHaveBeenCalledTimes(1)
    expect(memoryRecordMock).toHaveBeenCalledWith(expect.objectContaining({ moodSignal: 'steady-and-quiet' }))
  })

  it('Given a premium daily dispatch, should extract exactly once from the entry, in their language, after the insight row is written', async () => {
    userGetUniqueMock.mockResolvedValue({ ...PREMIUM_USER, language: 'pt-br' })
    const order: string[] = []
    insightCreateMock.mockImplementation(async () => {
      order.push('insight')
      return { id: 'insight-1' }
    })
    getMemoryExtractionMock.mockImplementation(async () => {
      order.push('extract')
      return { keywords: ['the day'], moodSignal: 'steady-and-quiet', themes: ['time-and-pace'], openThread: null }
    })

    await dispatch('reflection')

    expect(getMemoryExtractionMock).toHaveBeenCalledTimes(1)
    expect(getMemoryExtractionMock).toHaveBeenCalledWith(
      { descriptor: 'sereno', intensity: 3, reflection: 'the day settled early', writtenIn: 'pt-br' },
      undefined,
      'memory-daily',
    )
    expect(order).toEqual(['insight', 'extract'])
  })

  it('Given a premium daily dispatch, should record the extracted block for the entry with the lens', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)

    await dispatch('reflection')

    expect(memoryRecordMock).toHaveBeenCalledTimes(1)
    expect(memoryRecordMock).toHaveBeenCalledWith({
      sourceTextHash: expect.stringMatching(/^[a-f0-9]{32}$/),
      userId: 'user-1',
      moodEntryId: 'entry-1',
      keywords: ['the day'],
      moodSignal: 'steady-and-quiet',
      themes: ['time-and-pace'],
      openThread: null,
      lens: 'gestalt',
    })
  })

  it('Given a trialing user, should extract just like a premium user', async () => {
    userGetUniqueMock.mockResolvedValue(TRIALING_USER)

    await dispatch('reflection')

    expect(getMemoryExtractionMock).toHaveBeenCalledTimes(1)
    expect(memoryRecordMock).toHaveBeenCalledTimes(1)
  })

  it('Given a Catalan-language user, should name no language to the extractor', async () => {
    userGetUniqueMock.mockResolvedValue({ ...PREMIUM_USER, language: 'ca' })

    await dispatch('reflection')

    expect(getMemoryExtractionMock).toHaveBeenCalledWith(
      expect.objectContaining({ writtenIn: null }),
      undefined,
      'memory-daily',
    )
  })

  it('Given a keyword drawn from an earlier thread and absent from the entry, should record the block without it', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    renderedThreadPhrasesMock.mockReturnValue(['losing my job', 'flat'])
    getMemoryExtractionMock.mockResolvedValue({
      keywords: ['the day', 'job', 'flatness'],
      moodSignal: 'steady-and-quiet',
      themes: ['work'],
      openThread: null,
    })

    await dispatch('reflection')

    expect(memoryRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({ keywords: ['the day'], themes: ['work'] }),
    )
  })

  it('Given an openThread wholly copied from an earlier thread and absent from the entry, should record the block with openThread: null', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    renderedThreadPhrasesMock.mockReturnValue(['losing my job', 'flat'])
    getMemoryExtractionMock.mockResolvedValue({
      keywords: ['the day'],
      moodSignal: 'steady-and-quiet',
      themes: ['work'],
      openThread: { label: 'losing my job', feeling: 'heavy' },
    })

    await dispatch('reflection')

    expect(memoryRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({ openThread: null, keywords: ['the day'] }),
    )
  })

  it('Given an openThread named out of the entry, should record it untouched even with earlier threads present', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    renderedThreadPhrasesMock.mockReturnValue(['losing my job', 'flat'])
    const openThread = { label: 'the day that settled early', feeling: 'quiet' }
    getMemoryExtractionMock.mockResolvedValue({
      keywords: ['the day'],
      moodSignal: 'steady-and-quiet',
      themes: ['work'],
      openThread,
    })

    await dispatch('reflection')

    expect(memoryRecordMock).toHaveBeenCalledWith(expect.objectContaining({ openThread }))
  })

  it('Given an extraction that comes back empty, should record nothing and never call again', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    getMemoryExtractionMock.mockResolvedValue(null)

    await dispatch('reflection')

    expect(getMemoryExtractionMock).toHaveBeenCalledTimes(1)
    expect(memoryRecordMock).not.toHaveBeenCalled()
  })

  it('Given an extraction call that throws, should leave the insight written and the dispatch intact', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    getMemoryExtractionMock.mockRejectedValue(new Error('429'))

    await dispatch('reflection')

    expect(insightCreateMock).toHaveBeenCalledTimes(1)
    expect(memoryRecordMock).not.toHaveBeenCalled()
    expect(dispatchWeeklyExecuteMock).toHaveBeenCalledTimes(1)
    expect(dispatchPatternExecuteMock).toHaveBeenCalledTimes(1)
  })

  it('Given a premium mindset dispatch, should extract once on the mindset surface and record the moodSignal alone', async () => {
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    getMemoryExtractionMock.mockResolvedValue({
      keywords: ['the day'],
      moodSignal: 'tender-and-open',
      themes: ['time-and-pace'],
      openThread: { label: 'the day', feeling: 'quiet' },
    })

    await dispatch('mindset')

    expect(getMemoryExtractionMock).toHaveBeenCalledTimes(1)
    expect(getMemoryExtractionMock).toHaveBeenCalledWith(
      { descriptor: 'sereno', intensity: 3, reflection: '', writtenIn: 'en' },
      undefined,
      'memory-mindset',
    )
    expect(memoryRecordMock).toHaveBeenCalledWith({
      sourceTextHash: expect.stringMatching(/^[a-f0-9]{32}$/),
      userId: 'user-1',
      moodEntryId: 'entry-1',
      keywords: [],
      moodSignal: 'tender-and-open',
      themes: [],
      openThread: null,
      lens: 'gestalt',
    })
  })

  it('Given a mindset extraction with no moodSignal, should record nothing', async () => {
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    getMemoryExtractionMock.mockResolvedValue({
      keywords: ['work'],
      moodSignal: null,
      themes: ['work'],
      openThread: { label: 'the deadline', feeling: 'dread' },
    })

    await dispatch('mindset')

    expect(memoryRecordMock).not.toHaveBeenCalled()
  })

  it('Given the AI returns null (canned daily), should write the canned InsightItem and spend no extraction call', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    getInsightWithRetryMock.mockResolvedValue(null)

    await dispatch('reflection')

    expect(insightCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ source: 'canned' }) }),
    )
    expect(getMemoryExtractionMock).not.toHaveBeenCalled()
    expect(memoryRecordMock).not.toHaveBeenCalled()
  })

  it('Given the AI returns null (canned mindset), should write the canned InsightItem and spend no extraction call', async () => {
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    getMindsetMock.mockResolvedValue(null)

    await dispatch('mindset')

    expect(insightCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ source: 'canned' }) }),
    )
    expect(getMemoryExtractionMock).not.toHaveBeenCalled()
    expect(memoryRecordMock).not.toHaveBeenCalled()
  })

  it('Given record rejects, should still complete the dispatch and log a warning', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    memoryRecordMock.mockRejectedValue(new Error('db down'))
    const warn = vi.fn()
    const log = { warn, info: vi.fn(), error: vi.fn() } as unknown as FastifyBaseLogger

    await dispatch('reflection', log)

    expect(dispatchWeeklyExecuteMock).toHaveBeenCalledTimes(1)
    expect(dispatchPatternExecuteMock).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      expect.objectContaining({ err: expect.any(Error) }),
      '[ai:dispatch] memory fact write failed',
    )
  })

  it('Given the earlier-thread read rejects for a premium daily dispatch, should still create the insight, extract, and invoke weekly + pattern dispatchers', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    assembleMemoryContextMock.mockRejectedValue(new Error('db down'))

    await dispatch('reflection')

    expect(insightCreateMock).toHaveBeenCalledTimes(1)
    expect(getMemoryExtractionMock).toHaveBeenCalledTimes(1)
    expect(memoryRecordMock).toHaveBeenCalledTimes(1)
    expect(dispatchWeeklyExecuteMock).toHaveBeenCalledTimes(1)
    expect(dispatchPatternExecuteMock).toHaveBeenCalledTimes(1)
  })

  it.each(['reflection', 'mindset'] as const)(
    'Given a safety-flagged entry (%s), should send nothing anywhere: no prose call, no insight, no extraction, no follow-on dispatch',
    async (kind) => {
      userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
      moodGetUniqueMock.mockResolvedValue({ ...ENTRY, safetyFlag: true })

      await dispatch(kind)

      expect(getInsightWithRetryMock).not.toHaveBeenCalled()
      expect(getMindsetMock).not.toHaveBeenCalled()
      expect(insightCreateMock).not.toHaveBeenCalled()
      expect(getMemoryExtractionMock).not.toHaveBeenCalled()
      expect(memoryRecordMock).not.toHaveBeenCalled()
      expect(dispatchWeeklyExecuteMock).not.toHaveBeenCalled()
      expect(dispatchPatternExecuteMock).not.toHaveBeenCalled()
    },
  )

  it('Given a premium user, the weekly dispatch input should carry no memory key', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)

    await dispatch('reflection')

    const weeklyInput = dispatchWeeklyExecuteMock.mock.calls[0]![0] as Record<string, unknown>
    expect('memory' in weeklyInput).toBe(false)
  })
})

describe('[DispatchInsightUseCase] memory — ENTRY_LABELS', () => {
  const original = process.env['ENTRY_LABELS']

  beforeEach(() => {
    recordEntryLabelsMock.mockReset().mockResolvedValue(undefined)
  })

  afterEach(() => {
    if (original === undefined) delete process.env['ENTRY_LABELS']
    else process.env['ENTRY_LABELS'] = original
  })

  it('Given the flag reaches the user, should extract v2 on the daily path and record the labels', async () => {
    process.env['ENTRY_LABELS'] = 'all'
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)

    await dispatch('reflection')

    expect(getMemoryExtractionMock.mock.calls[0]?.[0]).toMatchObject({ entryLabels: { knownNames: ['Marta'] } })
    expect(memoryRecordMock).toHaveBeenCalledWith(expect.objectContaining({ extractionVersion: 'v2' }))
    expect(recordEntryLabelsMock).toHaveBeenCalledTimes(1)
  })

  it('Given the flag reaches the user, should keep a mood-only entry on the v1 extraction with no labels', async () => {
    process.env['ENTRY_LABELS'] = 'all'
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)

    await dispatch('mindset')

    expect(getMemoryExtractionMock.mock.calls[0]?.[0]).not.toHaveProperty('entryLabels')
    expect(recordEntryLabelsMock).not.toHaveBeenCalled()
  })

  it('Given the flag is off, should extract v1 and write no labels', async () => {
    delete process.env['ENTRY_LABELS']
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)

    await dispatch('reflection')

    expect(getMemoryExtractionMock.mock.calls[0]?.[0]).not.toHaveProperty('entryLabels')
    expect(recordEntryLabelsMock).not.toHaveBeenCalled()
  })

  it('Given a safety-flagged entry, should not extract or write labels at all', async () => {
    process.env['ENTRY_LABELS'] = 'all'
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, safetyFlag: true })
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)

    await dispatch('reflection')

    expect(getMemoryExtractionMock).not.toHaveBeenCalled()
    expect(recordEntryLabelsMock).not.toHaveBeenCalled()
  })
})
