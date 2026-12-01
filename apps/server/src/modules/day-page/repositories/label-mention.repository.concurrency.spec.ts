import { beforeEach, describe, expect, it, vi } from 'vitest'

type Mention = { id: string; removedAt: Date | null; label: { kind: string; key: string } }

const store = vi.hoisted(() => ({
  mentions: new Map<string, Mention>(),
  themes: [] as string[],
  lockTail: Promise.resolve() as Promise<void>,
  lockStatements: [] as string[],
}))

const yieldToOtherTransactions = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

vi.mock('../../../services/db/prisma', () => {
  const runTransaction = async (fn: (tx: unknown) => Promise<unknown>) => {
    let releaseLock: () => void = () => undefined
    let acquired = false
    const tx = {
      $queryRaw: async (strings: TemplateStringsArray) => {
        store.lockStatements.push(strings.join('?'))
        if (acquired) return []
        const previous = store.lockTail
        store.lockTail = new Promise<void>((resolve) => {
          releaseLock = resolve
        })
        acquired = true
        await previous
        return []
      },
      labelMention: {
        findFirst: async ({ where }: { where: { labelId: string } }) => store.mentions.get(where.labelId) ?? null,
        update: async ({ where, data }: { where: { id: string }; data: { removedAt: Date | null } }) => {
          const mention = [...store.mentions.values()].find((candidate) => candidate.id === where.id)
          if (mention) mention.removedAt = data.removedAt
        },
      },
      userMemoryFact: {
        findUnique: async () => {
          const snapshot = [...store.themes]
          await yieldToOtherTransactions()
          return { themes: snapshot }
        },
        update: async ({ data }: { data: { themes: string[] } }) => {
          store.themes = data.themes
        },
      },
    }
    try {
      return await fn(tx)
    } finally {
      if (acquired) releaseLock()
    }
  }
  return { prisma: { $transaction: runTransaction } }
})

const { LabelMentionRepository } = await import('./label-mention.repository')

const NOW = new Date('2026-10-27T10:00:00.000Z')

describe('[LabelMentionRepository] concurrent removals', () => {
  beforeEach(() => {
    store.mentions = new Map([
      ['work', { id: 'm-work', removedAt: null, label: { kind: 'theme', key: 'work' } }],
      ['home', { id: 'm-home', removedAt: null, label: { kind: 'theme', key: 'home' } }],
    ])
    store.themes = ['work', 'home', 'rest']
    store.lockTail = Promise.resolve()
    store.lockStatements = []
  })

  it('Given two theme removals on one entry at the same time, should drop both keys from fact.themes', async () => {
    const repository = new LabelMentionRepository()

    await Promise.all([
      repository.setRemoved('u', 'e', 'work', true, NOW),
      repository.setRemoved('u', 'e', 'home', true, NOW),
    ])

    expect(store.themes).toEqual(['rest'])
  })

  it('Given a removal racing the undo of another theme, should apply both', async () => {
    store.themes = ['home', 'rest']
    store.mentions.get('work')!.removedAt = NOW
    const repository = new LabelMentionRepository()

    await Promise.all([
      repository.setRemoved('u', 'e', 'work', false, NOW),
      repository.setRemoved('u', 'e', 'home', true, NOW),
    ])

    expect([...store.themes].sort()).toEqual(['rest', 'work'])
  })

  it('Given a theme removal, should lock the entry row before the fact row', async () => {
    await new LabelMentionRepository().setRemoved('u', 'e', 'work', true, NOW)

    expect(store.lockStatements).toHaveLength(2)
    expect(store.lockStatements[0]).toContain('"MoodEntry"')
    expect(store.lockStatements[1]).toContain('"UserMemoryFact"')
  })
})
