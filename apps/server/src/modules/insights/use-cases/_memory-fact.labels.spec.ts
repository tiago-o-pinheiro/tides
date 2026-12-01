import { beforeEach, describe, expect, it, vi } from 'vitest'

const getMemoryExtractionMock = vi.fn()
const memoryRecordMock = vi.fn()
const loadKnownNamesMock = vi.fn()
const recordEntryLabelsMock = vi.fn()

vi.mock('../../../services/ai/get-memory-extraction', () => ({
  getMemoryExtraction: getMemoryExtractionMock,
}))

vi.mock('../repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    recordWithoutRemovedThemes = memoryRecordMock
  },
}))

vi.mock('../../day-page/use-cases/label-aware-fact', async () => {
  const actual = await vi.importActual<typeof import('../../day-page/use-cases/label-aware-fact')>(
    '../../day-page/use-cases/label-aware-fact',
  )
  return {
    ...actual,
    loadKnownNames: loadKnownNamesMock,
  }
})

vi.mock('../../day-page/use-cases/record-entry-labels', () => ({
  recordEntryLabels: recordEntryLabelsMock,
}))

const { extractMemoryFact } = await import('./_memory-fact')

const ENTRY = {
  id: 'entry-1',
  descriptor: 'pesado',
  intensity: 4,
  reflection: 'hablé con mi hermana sobre el trabajo y se me hizo largo',
}

const BLOCK = {
  keywords: ['the same paragraph'],
  moodSignal: 'heavy-and-holding',
  themes: ['work', 'family'],
  openThread: { label: 'el trabajo', feeling: 'pesado' },
  themeWords: { work: 'el trabajo' },
  people: [{ name: 'mi hermana', mention: 'mi hermana' }],
}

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
  loadKnownNamesMock.mockReset().mockResolvedValue(['Marta', 'mi hermana'])
  recordEntryLabelsMock.mockReset().mockResolvedValue(undefined)
})

describe('[extractMemoryFact with entry labels]', () => {
  it('Given the flag is off, should call the v1 extraction, write the v1 fact and touch no label code', async () => {
    await extract()

    const request = getMemoryExtractionMock.mock.calls[0]?.[0]
    expect(request).not.toHaveProperty('entryLabels')
    expect(memoryRecordMock.mock.calls[0]?.[0]).not.toHaveProperty('extractionVersion')
    expect(loadKnownNamesMock).not.toHaveBeenCalled()
    expect(recordEntryLabelsMock).not.toHaveBeenCalled()
  })

  it('Given the flag is on, should pass the known names, mark the fact v2 and record the labels', async () => {
    await extract({ entryLabels: true })

    expect(getMemoryExtractionMock.mock.calls[0]?.[0]).toMatchObject({
      entryLabels: { knownNames: ['Marta', 'mi hermana'] },
    })
    expect(memoryRecordMock.mock.calls[0]?.[0]).toMatchObject({ extractionVersion: 'v2' })
    expect(recordEntryLabelsMock).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user-1', moodEntryId: 'entry-1', block: BLOCK }),
    )
  })

  it('Given a mood-only entry on the mindset surface, should use the v1 extraction and write no labels', async () => {
    await extract({ surface: 'mindset', entryLabels: true, entry: { ...ENTRY, reflection: '' } })

    expect(getMemoryExtractionMock.mock.calls[0]?.[0]).not.toHaveProperty('entryLabels')
    expect(loadKnownNamesMock).not.toHaveBeenCalled()
    expect(recordEntryLabelsMock).not.toHaveBeenCalled()
  })

  it('Given the extraction fails, should write neither fact nor labels', async () => {
    getMemoryExtractionMock.mockResolvedValue(null)
    await extract({ entryLabels: true })
    expect(memoryRecordMock).not.toHaveBeenCalled()
    expect(recordEntryLabelsMock).not.toHaveBeenCalled()
  })
})
