import { beforeEach, describe, expect, it, vi } from 'vitest'

const entryGetUnique = vi.fn()
const factGetOne = vi.fn()
const findByEntry = vi.fn()
const keep = vi.fn()
const decline = vi.fn()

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
vi.mock('../repositories/thread-choice.repository', () => ({
  ThreadChoiceRepository: class {
    findByEntry = findByEntry
    keep = keep
    decline = decline
  },
}))

const { SetThreadChoiceUseCase } = await import('./set-thread-choice.use-case')

const NOW = new Date('2026-10-27T10:00:00.000Z')

const row = (overrides: Record<string, unknown> = {}) => ({
  id: 'thread-1',
  userId: 'user-1',
  moodEntryId: 'entry-1',
  label: 'the move',
  chosenAt: null,
  declinedAt: null,
  droppedAt: null,
  resumedAt: null,
  activeFor: null,
  ...overrides,
})

describe('[SetThreadChoiceUseCase]', () => {
  beforeEach(() => {
    for (const mock of [entryGetUnique, factGetOne, findByEntry, keep, decline]) mock.mockReset()
    entryGetUnique.mockResolvedValue({ userId: 'user-1', safetyFlag: false })
    factGetOne.mockResolvedValue({ openThread: { label: 'the move.', feeling: 'dread' } })
    findByEntry.mockResolvedValue(null)
  })

  it("Given another user's entry, should throw NOT_FOUND and write nothing", async () => {
    entryGetUnique.mockResolvedValue({ userId: 'user-2', safetyFlag: false })

    await expect(
      new SetThreadChoiceUseCase().execute('user-1', 'entry-1', { choice: 'keep' }, NOW),
    ).rejects.toMatchObject({ code: 'NOT_FOUND', statusCode: 404 })
    expect(keep).not.toHaveBeenCalled()
  })

  it('Given a safety-flagged entry, should throw a 409', async () => {
    entryGetUnique.mockResolvedValue({ userId: 'user-1', safetyFlag: true })

    await expect(
      new SetThreadChoiceUseCase().execute('user-1', 'entry-1', { choice: 'keep' }, NOW),
    ).rejects.toMatchObject({ code: 'ENTRY_FLAGGED', statusCode: 409 })
  })

  it('Given an entry with no open thread, should throw NO_OPEN_THREAD as a 404', async () => {
    factGetOne.mockResolvedValue({ openThread: null })

    await expect(
      new SetThreadChoiceUseCase().execute('user-1', 'entry-1', { choice: 'keep' }, NOW),
    ).rejects.toMatchObject({ code: 'NO_OPEN_THREAD', statusCode: 404 })
  })

  it('Given an unknown choice, should throw a 400', async () => {
    await expect(
      new SetThreadChoiceUseCase().execute('user-1', 'entry-1', { choice: 'maybe' }, NOW),
    ).rejects.toMatchObject({ statusCode: 400 })
  })

  it('Given keep, should copy the hygienic label from the fact and answer kept with the thread id', async () => {
    keep.mockResolvedValue(row({ chosenAt: NOW, activeFor: 'user-1' }))

    const offer = await new SetThreadChoiceUseCase().execute('user-1', 'entry-1', { choice: 'keep' }, NOW)

    expect(keep).toHaveBeenCalledWith('user-1', 'entry-1', 'the move', NOW)
    expect(offer).toEqual({ label: 'the move', state: 'kept', threadId: 'thread-1' })
  })

  it('Given keep on an already kept thread, should answer kept without writing again', async () => {
    findByEntry.mockResolvedValue(row({ chosenAt: NOW, activeFor: 'user-1' }))

    const offer = await new SetThreadChoiceUseCase().execute('user-1', 'entry-1', { choice: 'keep' }, NOW)

    expect(keep).not.toHaveBeenCalled()
    expect(offer.state).toBe('kept')
  })

  it('Given decline, should record it and answer declined', async () => {
    decline.mockResolvedValue(row({ declinedAt: NOW }))

    const offer = await new SetThreadChoiceUseCase().execute('user-1', 'entry-1', { choice: 'decline' }, NOW)

    expect(decline).toHaveBeenCalledWith('user-1', 'entry-1', 'the move', NOW)
    expect(offer).toEqual({ label: 'the move', state: 'declined', threadId: null })
  })

  it('Given decline on an already declined thread, should not write again', async () => {
    findByEntry.mockResolvedValue(row({ declinedAt: NOW }))

    await new SetThreadChoiceUseCase().execute('user-1', 'entry-1', { choice: 'decline' }, NOW)

    expect(decline).not.toHaveBeenCalled()
  })

  it('Given a resumed thread, should report resumed whatever the choice', async () => {
    findByEntry.mockResolvedValue(row({ chosenAt: NOW, resumedAt: NOW }))

    const offer = await new SetThreadChoiceUseCase().execute('user-1', 'entry-1', { choice: 'keep' }, NOW)

    expect(offer.state).toBe('resumed')
    expect(keep).not.toHaveBeenCalled()
  })
})
