import { beforeEach, describe, expect, it, vi } from 'vitest'

const entryGetUnique = vi.hoisted(() => vi.fn())
const userGetUnique = vi.hoisted(() => vi.fn())
const factGetOne = vi.hoisted(() => vi.fn())
const listByEntry = vi.hoisted(() => vi.fn())
const liveForEntry = vi.hoisted(() => vi.fn())
const findByEntry = vi.hoisted(() => vi.fn())
const fillUnansweredTurns = vi.hoisted(() => vi.fn())

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = entryGetUnique
  },
}))
vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUnique
  },
}))
vi.mock('../../insights/repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    getOne = factGetOne
  },
}))
vi.mock('../repositories/entry-reply.repository', () => ({
  EntryReplyRepository: class {
    listByEntry = listByEntry
  },
}))
vi.mock('../repositories/label-mention.repository', () => ({
  LabelMentionRepository: class {
    liveForEntry = liveForEntry
  },
}))
vi.mock('../repositories/thread-choice.repository', () => ({
  ThreadChoiceRepository: class {
    findByEntry = findByEntry
  },
}))
vi.mock('./fill-unanswered-turns', () => ({ fillUnansweredTurns }))

const { GetDayExtrasUseCase } = await import('./get-day-extras.use-case')
const { entryReplyConfig } = await import('../../../services/day-page/entry-reply-config')

const mentionOf = (id: string, kind: string, key: string, display: string | null) => ({
  span: `span ${id}`,
  label: { id, kind, key, display },
})

describe('[GetDayExtrasUseCase]', () => {
  beforeEach(() => {
    for (const mock of [entryGetUnique, userGetUnique, factGetOne, listByEntry, liveForEntry, findByEntry, fillUnansweredTurns]) {
      mock.mockReset()
    }
    vi.stubEnv('ENTRY_REPLY', 'all')
    entryGetUnique.mockResolvedValue({ userId: 'user-1', reflection: 'Hablé con Ana.', safetyFlag: false })
    userGetUnique.mockResolvedValue({ email: 'a@b.c', aiReflectionsEnabled: true })
    factGetOne.mockResolvedValue({ themes: ['work'], openThread: null })
    listByEntry.mockResolvedValue([])
    liveForEntry.mockResolvedValue([])
    findByEntry.mockResolvedValue(null)
    expect(entryReplyConfig.mode()).toBe('all')
  })

  it("Given another user's entry, should throw NOT_FOUND and read nothing else", async () => {
    entryGetUnique.mockResolvedValue({ userId: 'user-2', reflection: 'x', safetyFlag: false })

    await expect(new GetDayExtrasUseCase().execute('user-1', 'e1')).rejects.toMatchObject({ statusCode: 404 })
    expect(fillUnansweredTurns).not.toHaveBeenCalled()
    expect(liveForEntry).not.toHaveBeenCalled()
  })

  it('Given stale unanswered turns, should fill them before reading the replies', async () => {
    await new GetDayExtrasUseCase().execute('user-1', 'e1')

    expect(fillUnansweredTurns.mock.invocationCallOrder[0]).toBeLessThan(listByEntry.mock.invocationCallOrder[0] ?? 0)
  })

  it('Given live mentions, should return them flat and read only live ones', async () => {
    liveForEntry.mockResolvedValue([mentionOf('l1', 'theme', 'work', null), mentionOf('l2', 'person', 'ana', 'Ana')])

    const extras = await new GetDayExtrasUseCase().execute('user-1', 'e1')

    expect(extras.labels).toEqual([
      { labelId: 'l1', kind: 'theme', key: 'work', display: null, span: 'span l1' },
      { labelId: 'l2', kind: 'person', key: 'ana', display: 'Ana', span: 'span l2' },
    ])
    expect(liveForEntry).toHaveBeenCalledWith('e1')
  })

  it("Given a theme whose key is not in the entry's fact.themes, should leave it out but keep people", async () => {
    factGetOne.mockResolvedValue({ themes: [], openThread: null })
    liveForEntry.mockResolvedValue([mentionOf('l1', 'theme', 'work', null), mentionOf('l2', 'place', 'girona', 'Girona')])

    const extras = await new GetDayExtrasUseCase().execute('user-1', 'e1')

    expect(extras.labels.map((label) => label.labelId)).toEqual(['l2'])
  })

  it('Given a flagged entry, should return no labels and no thread', async () => {
    entryGetUnique.mockResolvedValue({ userId: 'user-1', reflection: 'x', safetyFlag: true })
    liveForEntry.mockResolvedValue([mentionOf('l2', 'person', 'ana', 'Ana')])
    factGetOne.mockResolvedValue({ themes: [], openThread: { label: 'la casa', feeling: 'x' } })

    const extras = await new GetDayExtrasUseCase().execute('user-1', 'e1')

    expect(extras.labels).toEqual([])
    expect(extras.thread).toBeNull()
    expect(extras.canReply).toBe(false)
  })

  it('Given an open thread and no choice, should offer it as open', async () => {
    factGetOne.mockResolvedValue({ themes: [], openThread: { label: 'la casa.', feeling: 'x' } })

    const extras = await new GetDayExtrasUseCase().execute('user-1', 'e1')

    expect(extras.thread).toEqual({ label: 'la casa', state: 'open', threadId: null })
  })

  it('Given a kept choice, should return its state and id', async () => {
    factGetOne.mockResolvedValue({ themes: [], openThread: { label: 'la casa', feeling: 'x' } })
    findByEntry.mockResolvedValue({
      id: 't1', label: 'la casa', chosenAt: new Date(), declinedAt: null, droppedAt: null, resumedAt: null, activeFor: 'user-1',
    })

    const extras = await new GetDayExtrasUseCase().execute('user-1', 'e1')

    expect(extras.thread).toEqual({ label: 'la casa', state: 'kept', threadId: 't1' })
  })

  it('Given no open thread and no choice, should return null', async () => {
    const extras = await new GetDayExtrasUseCase().execute('user-1', 'e1')

    expect(extras.thread).toBeNull()
  })

  it('Given words, AI reflections on and no turns, should open replies; given AI reflections off, should close them', async () => {
    expect((await new GetDayExtrasUseCase().execute('user-1', 'e1')).canReply).toBe(true)

    userGetUnique.mockResolvedValue({ email: 'a@b.c', aiReflectionsEnabled: false })
    expect((await new GetDayExtrasUseCase().execute('user-1', 'e1')).canReply).toBe(false)
  })
})
