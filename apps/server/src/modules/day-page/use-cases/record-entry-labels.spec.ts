import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AiMemoryBlock } from '../../../services/ai/parse-ai-json'

type Label = { id: string; userId: string; kind: string; key: string; display: string | null; lastSeenAt: Date }
type Mention = {
  labelId: string
  moodEntryId: string
  mention: string
  span: string
  capturedAt: Date
  removedAt: Date | null
  staleAt: Date | null
}

const store = vi.hoisted(() => ({
  entry: null as null | { userId: string; reflection: string; capturedAt: Date; safetyFlag: boolean },
  labels: [] as Label[],
  mentions: [] as Mention[],
  lockTail: Promise.resolve() as Promise<void>,
  operations: [] as string[],
  deadlocksToThrow: 0,
}))

type FakeTx = { release: () => void }

const acquireEntryLock = async (tx: FakeTx): Promise<void> => {
  const previous = store.lockTail
  store.lockTail = new Promise<void>((resolve) => {
    tx.release = resolve
  })
  await previous
}

const yieldToOtherTransactions = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = async () => store.entry
  },
}))

vi.mock('../repositories/user-label.repository', () => ({
  UserLabelRepository: class {
    findByKeys = async (userId: string, kind: string, keys: string[]) => {
      store.operations.push(`find:${kind}:${keys.join(',')}`)
      return store.labels.filter((l) => l.userId === userId && l.kind === kind && keys.includes(l.key))
    }
    findOrCreate = async (userId: string, kind: string, key: string, display: string | null, seenAt: Date) => {
      store.operations.push(`create:${kind}:${key}`)
      const existing = store.labels.find((l) => l.userId === userId && l.kind === kind && l.key === key)
      if (existing) return existing
      const created = { id: `label-${store.labels.length + 1}`, userId, kind, key, display, lastSeenAt: seenAt }
      store.labels.push(created)
      return created
    }
    touch = async (id: string, seenAt: Date) => {
      store.operations.push(`touch:${store.labels.find((l) => l.id === id)?.key}`)
      const label = store.labels.find((l) => l.id === id)
      if (label && label.lastSeenAt < seenAt) label.lastSeenAt = seenAt
    }
  },
}))

vi.mock('../repositories/label-mention.repository', () => ({
  LabelMentionRepository: class {
    transaction = async (work: (tx: FakeTx) => Promise<unknown>) => {
      const tx: FakeTx = { release: () => undefined }
      try {
        const result = await work(tx)
        if (store.deadlocksToThrow > 0) {
          store.deadlocksToThrow -= 1
          store.mentions = []
          throw Object.assign(new Error('deadlock detected'), { code: '40P01' })
        }
        return result
      } finally {
        tx.release()
      }
    }
    lockEntry = async (tx: FakeTx) => acquireEntryLock(tx)
    statesForEntry = async (moodEntryId: string) => {
      await yieldToOtherTransactions()
      return store.mentions.filter((m) => m.moodEntryId === moodEntryId).map((m) => ({ labelId: m.labelId, removedAt: m.removedAt }))
    }
    writeLive = async (input: Omit<Mention, 'removedAt' | 'staleAt'>) => {
      const existing = store.mentions.find((m) => m.moodEntryId === input.moodEntryId && m.labelId === input.labelId)
      if (existing) Object.assign(existing, input, { staleAt: null })
      else store.mentions.push({ ...input, removedAt: null, staleAt: null })
    }
  },
}))

const { recordEntryLabels } = await import('./record-entry-labels')

const CAPTURED_AT = new Date('2026-10-20T20:00:00.000Z')
const REFLECTION =
  'Hoy hablé con mi hermana sobre el trabajo. Luego caminé hasta Girona, cansado de la oficina, y pensé en Marta.'

const block = (overrides: Partial<AiMemoryBlock> = {}): AiMemoryBlock => ({
  keywords: [],
  moodSignal: null,
  themes: ['work'],
  openThread: null,
  themeWords: { work: 'el trabajo' },
  people: [{ name: 'mi hermana', mention: 'mi hermana' }],
  places: [{ name: 'Girona', mention: 'Girona' }],
  ...overrides,
})

const run = (b: AiMemoryBlock, moodEntryId = 'entry-1') =>
  recordEntryLabels({ userId: 'user-1', moodEntryId, block: b })

beforeEach(() => {
  store.entry = { userId: 'user-1', reflection: REFLECTION, capturedAt: CAPTURED_AT, safetyFlag: false }
  store.labels = []
  store.mentions = []
  store.lockTail = Promise.resolve()
  store.operations = []
  store.deadlocksToThrow = 0
})

describe('[recordEntryLabels]', () => {
  it.each([
    ['Marta then Girona', [{ name: 'Marta', mention: 'Marta' }, { name: 'mi hermana', mention: 'mi hermana' }]],
    ['reversed', [{ name: 'mi hermana', mention: 'mi hermana' }, { name: 'Marta', mention: 'Marta' }]],
  ])('Given the model lists people %s, should create and touch labels in (kind, key) order', async (_label, people) => {
    await run(block({ people, places: [{ name: 'Girona', mention: 'Girona' }] }))

    expect(store.operations).toEqual([
      'find:person:hermana,marta',
      'find:place:girona',
      'create:person:hermana',
      'touch:hermana',
      'create:person:marta',
      'touch:marta',
      'create:place:girona',
      'touch:girona',
      'create:theme:work',
      'touch:work',
    ])
  })

  it('Given the first attempt hits a deadlock, should retry the transaction once and write the labels', async () => {
    store.deadlocksToThrow = 1

    await run(block())

    expect(store.mentions).toHaveLength(3)
  })

  it('Given two deadlocks in a row, should give up without throwing', async () => {
    store.deadlocksToThrow = 2

    await expect(run(block())).resolves.toBeUndefined()
    expect(store.mentions).toHaveLength(0)
  })

  it('Given a v2 block, should store theme, person and place mentions with verbatim spans', async () => {
    await run(block())

    expect(store.labels.map((l) => [l.kind, l.key, l.display])).toEqual([
      ['person', 'hermana', 'mi hermana'],
      ['place', 'girona', 'Girona'],
      ['theme', 'work', null],
    ])
    expect(store.mentions).toHaveLength(3)
    for (const mention of store.mentions) {
      expect(REFLECTION.includes(mention.mention)).toBe(true)
      expect(REFLECTION.includes(mention.span)).toBe(true)
      expect(mention.span.toLowerCase()).toContain(mention.mention.toLowerCase())
      expect(mention.capturedAt).toEqual(CAPTURED_AT)
    }
    expect(store.mentions[0]?.span).toBe('Hoy hablé con mi hermana sobre el trabajo.')
  })

  it('Given a mention in other casing, should store the actual substring', async () => {
    await run(block({ people: [{ name: 'Marta', mention: 'MARTA' }], places: [], themeWords: {} }))
    expect(store.mentions.map((m) => m.mention)).toEqual(['Marta'])
  })

  it('Given the Q10 forms, should reuse one label and keep the first display', async () => {
    store.entry = { ...store.entry!, reflection: 'Llamé a mi hermana y luego a mi hermana otra vez.' }
    await run(block({ themes: [], themeWords: {}, places: [], people: [{ name: 'mi hermana', mention: 'mi hermana' }] }))

    store.entry = { ...store.entry!, reflection: 'Hablé con hermana en la cena.' }
    await run(block({ themes: [], themeWords: {}, places: [], people: [{ name: 'hermana', mention: 'hermana' }] }), 'entry-2')

    store.entry = { ...store.entry!, reflection: 'Me escribió a mi hermana, sí.' }
    await run(block({ themes: [], themeWords: {}, places: [], people: [{ name: 'a mi hermana', mention: 'a mi hermana' }] }), 'entry-3')

    expect(store.labels).toHaveLength(1)
    expect(store.labels[0]).toMatchObject({ key: 'hermana', display: 'mi hermana' })
    expect(store.mentions).toHaveLength(3)
  })

  it('Given an invented name that is not in the text nor an existing label, should drop it', async () => {
    await run(block({ themes: [], themeWords: {}, places: [], people: [{ name: 'Lucía', mention: 'mi hermana' }] }))
    expect(store.labels).toEqual([])
    expect(store.mentions).toEqual([])
  })

  it('Given a name absent from the text but equal to an existing display form, should reuse the label', async () => {
    store.labels.push({ id: 'label-0', userId: 'user-1', kind: 'person', key: 'hermana', display: 'mi hermana', lastSeenAt: new Date(0) })
    store.entry = { ...store.entry!, reflection: 'Ella me llamó por la tarde y hablamos mucho.' }
    await run(block({ themes: [], themeWords: {}, places: [], people: [{ name: 'mi hermana', mention: 'Ella' }] }))
    expect(store.mentions).toHaveLength(1)
    expect(store.mentions[0]).toMatchObject({ labelId: 'label-0', mention: 'Ella' })
  })

  it('Given a mention that is not in the reflection, should write no label', async () => {
    await run(block({ themes: [], themeWords: {}, places: [], people: [{ name: 'Marta', mention: 'con Marta ayer' }] }))
    expect(store.labels).toEqual([])
  })

  it('Given a theme without a found fragment, should write no theme mention', async () => {
    await run(block({ places: [], people: [], themeWords: { work: 'la jefa' } }))
    expect(store.mentions).toEqual([])
  })

  it('Given a theme key not in themes, should ignore its words', async () => {
    await run(block({ places: [], people: [], themes: [], themeWords: { work: 'el trabajo' } }))
    expect(store.mentions).toEqual([])
  })

  it('Given a tombstoned mention, should neither recreate nor un-remove it', async () => {
    await run(block())
    const removedAt = new Date('2026-10-21T00:00:00.000Z')
    const themeLabel = store.labels.find((l) => l.kind === 'theme')!
    const themeMention = store.mentions.find((m) => m.labelId === themeLabel.id)!
    themeMention.removedAt = removedAt
    themeMention.mention = 'edited'

    await run(block())

    expect(themeMention.removedAt).toEqual(removedAt)
    expect(themeMention.mention).toBe('edited')
    expect(store.mentions).toHaveLength(3)
  })

  it('Given a second run, should not duplicate mentions and should clear staleness', async () => {
    await run(block())
    store.mentions[0]!.staleAt = new Date()
    await run(block())
    expect(store.mentions).toHaveLength(3)
    expect(store.mentions[0]!.staleAt).toBeNull()
  })

  it('Given a mood-only entry, should write no labels', async () => {
    store.entry = { ...store.entry!, reflection: '   ' }
    await run(block())
    expect(store.labels).toEqual([])
    expect(store.mentions).toEqual([])
  })

  it('Given a safety-flagged entry, should write no labels', async () => {
    store.entry = { ...store.entry!, safetyFlag: true }
    await run(block())
    expect(store.labels).toEqual([])
  })

  it('Given an entry owned by someone else, should write no labels', async () => {
    store.entry = { ...store.entry!, userId: 'user-2' }
    await run(block())
    expect(store.labels).toEqual([])
  })

  it('Given a v1 block without labels, should write nothing', async () => {
    await run({ keywords: ['x'], moodSignal: null, themes: ['work'], openThread: null })
    expect(store.labels).toEqual([])
  })

  it('Given a failing write, should swallow the error and log it', async () => {
    const log = { warn: vi.fn() }
    store.entry = { userId: 'user-1', reflection: REFLECTION, capturedAt: CAPTURED_AT, safetyFlag: false }
    const spy = vi.spyOn(store.labels, 'push').mockImplementation(() => {
      throw new Error('db down')
    })
    await recordEntryLabels({ userId: 'user-1', moodEntryId: 'e', block: block(), log: log as never })
    spy.mockRestore()
    expect(log.warn).toHaveBeenCalled()
  })

  it('Given an edit that removes the name committing while the run waits for the lock, should leave the stale mention stale', async () => {
    store.entry = { ...store.entry!, reflection: 'Hoy pensé en Marta toda la tarde.' }
    await run(block({ themes: [], themeWords: {}, places: [], people: [{ name: 'Marta', mention: 'Marta' }] }))
    const mention = store.mentions[0]!
    const staleAt = new Date('2026-10-27T10:00:00.000Z')

    const edit: FakeTx = { release: () => undefined }
    await acquireEntryLock(edit)
    const editCommitted = yieldToOtherTransactions().then(() => {
      store.entry = { ...store.entry!, reflection: 'Hoy pensé en la tarde.' }
      mention.staleAt = staleAt
      edit.release()
    })
    await run(block({ themes: [], themeWords: {}, places: [], people: [{ name: 'Marta', mention: 'Marta' }] }))
    await editCommitted

    expect(mention.staleAt).toEqual(staleAt)
  })
})
