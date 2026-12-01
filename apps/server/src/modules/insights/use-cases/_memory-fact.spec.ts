import { describe, expect, it, vi, beforeEach } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'

const getMemoryExtractionMock = vi.fn()
const memoryRecordMock = vi.fn()
const assembleMemoryContextMock = vi.fn()

vi.mock('../../../services/ai/get-memory-extraction', () => ({
  getMemoryExtraction: getMemoryExtractionMock,
}))

vi.mock('../repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    recordWithoutRemovedThemes = memoryRecordMock
  },
}))

vi.mock('./assemble-memory-context', async () => ({
  ...(await vi.importActual<typeof import('./assemble-memory-context')>('./assemble-memory-context')),
  assembleMemoryContext: assembleMemoryContextMock,
}))

const { extractMemoryFact, factForEntry, loadPriorThreadPhrases, screenedMemoryFact } = await import(
  './_memory-fact'
)

const ENTRY = {
  id: 'entry-1',
  descriptor: 'pesado',
  intensity: 4,
  reflection: 'sigo reescribiendo el mismo párrafo sobre por qué me fui',
}

const BLOCK = {
  keywords: ['the same paragraph'],
  moodSignal: 'heavy-and-holding',
  themes: ['work'],
  openThread: { label: 'por qué me fui', feeling: 'pesado' },
}

const log = (): FastifyBaseLogger =>
  ({ warn: vi.fn(), info: vi.fn() }) as unknown as FastifyBaseLogger

const extract = (overrides: Partial<Parameters<typeof extractMemoryFact>[0]> = {}) =>
  extractMemoryFact({
    surface: 'daily',
    userId: 'user-1',
    entry: ENTRY,
    writtenIn: 'es',
    lens: 'gestalt',
    priorThreadPhrases: [],
    ...overrides,
  })

beforeEach(() => {
  getMemoryExtractionMock.mockReset().mockResolvedValue(BLOCK)
  memoryRecordMock.mockReset().mockImplementation(async (fact: unknown) => fact)
  assembleMemoryContextMock.mockReset().mockResolvedValue({ openThreads: [] })
})

describe('[extractMemoryFact]', () => {
  it('Given a daily entry, should extract once from the entry alone, in their language, on the memory-daily surface', async () => {
    const entryLog = log()

    await extract({ log: entryLog })

    expect(getMemoryExtractionMock).toHaveBeenCalledTimes(1)
    expect(getMemoryExtractionMock).toHaveBeenCalledWith(
      { descriptor: 'pesado', intensity: 4, reflection: ENTRY.reflection, writtenIn: 'es' },
      entryLog,
      'memory-daily',
    )
  })

  it('Given a mindset entry, should spend its call on the memory-mindset surface', async () => {
    await extract({ surface: 'mindset', entry: { ...ENTRY, reflection: '' } })

    expect(getMemoryExtractionMock).toHaveBeenCalledWith(expect.anything(), undefined, 'memory-mindset')
  })

  it('Given an extracted block, should record it with the entry, the user and the lens', async () => {
    await extract({ lens: 'cbt' })

    expect(memoryRecordMock).toHaveBeenCalledWith({
      sourceTextHash: expect.stringMatching(/^[a-f0-9]{32}$/),
      userId: 'user-1',
      moodEntryId: 'entry-1',
      keywords: ['the same paragraph'],
      moodSignal: 'heavy-and-holding',
      themes: ['work'],
      openThread: { label: 'por qué me fui', feeling: 'pesado' },
      lens: 'cbt',
    })
  })

  it('Given a thread wholly copied from an earlier one and absent from the entry, should record the block without it', async () => {
    getMemoryExtractionMock.mockResolvedValue({
      ...BLOCK,
      openThread: { label: 'que me han echado del trabajo', feeling: 'tristeza' },
    })

    await extract({ priorThreadPhrases: ['que me han echado del trabajo', 'tristeza'] })

    expect(memoryRecordMock).toHaveBeenCalledWith(expect.objectContaining({ openThread: null }))
  })

  it('Given an entry with no writing, should keep the moodSignal and nothing the extractor supplied beyond it', async () => {
    await extract({ surface: 'mindset', entry: { ...ENTRY, reflection: '  ' } })

    expect(memoryRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({ keywords: [], themes: [], openThread: null, moodSignal: 'heavy-and-holding' }),
    )
  })

  it('Given a mindset dispatch on a row that somehow holds writing, should send no reflection and keep only the moodSignal', async () => {
    await extract({ surface: 'mindset' })

    expect(getMemoryExtractionMock).toHaveBeenCalledWith(
      expect.objectContaining({ reflection: '' }),
      undefined,
      'memory-mindset',
    )
    expect(memoryRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({ keywords: [], themes: [], openThread: null, moodSignal: 'heavy-and-holding' }),
    )
  })

  it('Given an entry with no writing and no moodSignal back, should record nothing', async () => {
    getMemoryExtractionMock.mockResolvedValue({ ...BLOCK, moodSignal: null })

    await extract({ surface: 'mindset', entry: { ...ENTRY, reflection: '' } })

    expect(memoryRecordMock).not.toHaveBeenCalled()
  })

  it('Given an extraction that returns nothing, should record nothing', async () => {
    getMemoryExtractionMock.mockResolvedValue(null)

    await extract()

    expect(memoryRecordMock).not.toHaveBeenCalled()
  })

  it('Given an extraction that throws, should warn, keep no fact, and never throw', async () => {
    getMemoryExtractionMock.mockRejectedValue(new Error('provider down'))
    const entryLog = log()

    await expect(extract({ log: entryLog })).resolves.toBeNull()

    expect(memoryRecordMock).not.toHaveBeenCalled()
    expect(entryLog.warn).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'ai.memory.extraction_failed', surface: 'daily', moodEntryId: 'entry-1' }),
      expect.any(String),
    )
  })

  it('Given the fact write rejects, should warn and never throw', async () => {
    memoryRecordMock.mockRejectedValue(new Error('db down'))
    const entryLog = log()

    await expect(extract({ log: entryLog })).resolves.toMatchObject({ moodEntryId: 'entry-1' })

    expect(entryLog.warn).toHaveBeenCalled()
  })
})

describe('[factForEntry]', () => {
  const FACT = {
    userId: 'user-1',
    moodEntryId: 'entry-1',
    keywords: ['sleep'],
    moodSignal: 'steady-and-quiet',
    themes: ['sleep'],
    openThread: { label: 'el sueño', feeling: 'cansancio' },
    lens: 'gestalt' as const,
  }

  it('Given writing, should keep the fact whole', () => {
    expect(factForEntry(FACT, true)).toBe(FACT)
  })

  it('Given no writing, should keep only the moodSignal', () => {
    expect(factForEntry(FACT, false)).toEqual({ ...FACT, keywords: [], themes: [], openThread: null })
  })
})

describe('[loadPriorThreadPhrases]', () => {
  it('Given open threads, should return each label and feeling', async () => {
    assembleMemoryContextMock.mockResolvedValue({
      openThreads: [{ label: 'la mudanza', feeling: 'miedo', ageInDays: 3, occurrenceCount: 1 }],
    })

    await expect(loadPriorThreadPhrases('user-1', new Date(), 'entry-1')).resolves.toEqual(['la mudanza', 'miedo'])
    expect(assembleMemoryContextMock).toHaveBeenCalledWith('user-1', expect.any(Date), { excludeMoodEntryId: 'entry-1' })
  })

  it('Given the context read fails, should return no phrases and warn', async () => {
    assembleMemoryContextMock.mockRejectedValue(new Error('db down'))
    const entryLog = log()

    await expect(loadPriorThreadPhrases('user-1', new Date(), 'entry-1', entryLog)).resolves.toEqual([])
    expect(entryLog.warn).toHaveBeenCalled()
  })
})

describe('[screenedMemoryFact]', () => {
  it('Given a block whose keyword and thread both came from the injected phrases, should drop both', () => {
    const fact = screenedMemoryFact({
      userId: 'user-1',
      moodEntryId: 'entry-1',
      descriptor: 'pesado',
      reflection: ENTRY.reflection,
      injectedPhrases: ['que me han echado del trabajo', 'tristeza'],
      memory: {
        keywords: ['párrafo', 'trabajo'],
        moodSignal: 'heavy-and-holding',
        themes: ['work'],
        openThread: { label: 'que me han echado del trabajo', feeling: 'tristeza' },
      },
      lens: 'gestalt',
    })

    expect(fact.keywords).toEqual(['párrafo'])
    expect(fact.openThread).toBeNull()
    expect(fact.moodSignal).toBe('heavy-and-holding')
    expect(fact.themes).toEqual(['work'])
    expect(fact.lens).toBe('gestalt')
  })
})
