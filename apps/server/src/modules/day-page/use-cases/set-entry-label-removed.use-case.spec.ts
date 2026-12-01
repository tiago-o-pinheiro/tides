import { beforeEach, describe, expect, it, vi } from 'vitest'

const entryGetUnique = vi.hoisted(() => vi.fn())
const factGetOne = vi.hoisted(() => vi.fn())
const setRemoved = vi.hoisted(() => vi.fn())
const liveForEntry = vi.hoisted(() => vi.fn())

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = entryGetUnique
  },
}))
vi.mock('../../insights/repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    getOne = factGetOne
  },
}))
vi.mock('../repositories/label-mention.repository', () => ({
  LabelMentionRepository: class {
    setRemoved = setRemoved
    liveForEntry = liveForEntry
  },
}))

const { SetEntryLabelRemovedUseCase } = await import('./set-entry-label-removed.use-case')

const NOW = new Date('2026-10-27T10:00:00.000Z')

describe('[SetEntryLabelRemovedUseCase]', () => {
  beforeEach(() => {
    for (const mock of [entryGetUnique, factGetOne, setRemoved, liveForEntry]) mock.mockReset()
    entryGetUnique.mockResolvedValue({ userId: 'user-1', reflection: 'text', safetyFlag: false })
    setRemoved.mockResolvedValue(true)
    factGetOne.mockResolvedValue({ themes: ['work'] })
    liveForEntry.mockResolvedValue([
      { span: 'Trabajo mucho.', label: { id: 'l1', kind: 'theme', key: 'work', display: null } },
    ])
  })

  it("Given another user's entry, should throw NOT_FOUND without writing", async () => {
    entryGetUnique.mockResolvedValue({ userId: 'user-2', reflection: 'text', safetyFlag: false })

    await expect(new SetEntryLabelRemovedUseCase().execute('user-1', 'e1', 'l1', true, NOW)).rejects.toMatchObject({
      statusCode: 404,
    })
    expect(setRemoved).not.toHaveBeenCalled()
  })

  it('Given a label not on the entry, should throw NOT_FOUND', async () => {
    setRemoved.mockResolvedValue(false)

    await expect(new SetEntryLabelRemovedUseCase().execute('user-1', 'e1', 'l1', true, NOW)).rejects.toMatchObject({
      statusCode: 404,
      code: 'LABEL_NOT_ON_ENTRY',
    })
  })

  it('Given a removal, should write it owner-scoped and return the remaining live labels', async () => {
    liveForEntry.mockResolvedValue([])

    const labels = await new SetEntryLabelRemovedUseCase().execute('user-1', 'e1', 'l1', true, NOW)

    expect(setRemoved).toHaveBeenCalledWith('user-1', 'e1', 'l1', true, NOW)
    expect(labels).toEqual([])
  })

  it('Given an undo, should return the restored label flat', async () => {
    const labels = await new SetEntryLabelRemovedUseCase().execute('user-1', 'e1', 'l1', false, NOW)

    expect(labels).toEqual([{ labelId: 'l1', kind: 'theme', key: 'work', display: null, span: 'Trabajo mucho.' }])
  })
})
