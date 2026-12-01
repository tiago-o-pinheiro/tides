import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RecordMemoryFactInput } from './user-memory-fact.repository'

type Mention = { id: string; removedAt: Date | null; label: { kind: string; key: string } }
type Fact = { themes: string[]; keywords: string[] }

const store = vi.hoisted(() => ({
  mentions: new Map<string, Mention>(),
  fact: null as Fact | null,
  lockTail: Promise.resolve() as Promise<void>,
  tombstoneReadFails: false,
  upserts: 0,
}))

const yieldToOtherTransactions = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

vi.mock('../../../services/db/prisma', () => {
  const runTransaction = async (fn: (tx: unknown) => Promise<unknown>) => {
    let releaseLock: () => void = () => undefined
    let acquired = false
    const tx = {
      $queryRaw: async () => {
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
        findMany: async () => {
          if (store.tombstoneReadFails) throw new Error('tombstone read failed')
          const removed = [...store.mentions.values()].filter(
            (mention) => mention.removedAt !== null && mention.label.kind === 'theme',
          )
          await yieldToOtherTransactions()
          return removed.map((mention) => ({ label: { key: mention.label.key } }))
        },
        findFirst: async ({ where }: { where: { labelId: string } }) => store.mentions.get(where.labelId) ?? null,
        update: async ({ where, data }: { where: { id: string }; data: { removedAt: Date | null } }) => {
          const mention = [...store.mentions.values()].find((candidate) => candidate.id === where.id)
          if (mention) mention.removedAt = data.removedAt
        },
      },
      userMemoryFact: {
        findUnique: async () => (store.fact ? { themes: [...store.fact.themes] } : null),
        update: async ({ data }: { data: { themes: string[] } }) => {
          if (store.fact) store.fact.themes = data.themes
        },
        upsert: async ({ create }: { create: { themes: string[]; keywords: string[] } }) => {
          store.upserts += 1
          await yieldToOtherTransactions()
          store.fact = { themes: create.themes, keywords: create.keywords }
        },
        updateMany: async ({ data }: { data: Fact }) => {
          if (!store.fact) return { count: 0 }
          store.fact = { themes: data.themes, keywords: data.keywords }
          return { count: 1 }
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

const { UserMemoryFactRepository } = await import('./user-memory-fact.repository')
const { LabelMentionRepository } = await import('../../day-page/repositories/label-mention.repository')

const NOW = new Date('2026-10-27T10:00:00.000Z')

const input: RecordMemoryFactInput = {
  userId: 'u',
  moodEntryId: 'e',
  keywords: ['sleep'],
  moodSignal: null,
  themes: ['work', 'rest'],
  openThread: null,
  lens: 'gestalt',
}

describe('[UserMemoryFactRepository] writes racing a theme removal', () => {
  beforeEach(() => {
    store.mentions = new Map([['work', { id: 'm-work', removedAt: null, label: { kind: 'theme', key: 'work' } }]])
    store.fact = null
    store.lockTail = Promise.resolve()
    store.tombstoneReadFails = false
    store.upserts = 0
  })

  it('Given no fact row yet and a removal queued behind the first write, should end without the removed key', async () => {
    await Promise.all([
      new UserMemoryFactRepository().recordWithoutRemovedThemes({ ...input }),
      new LabelMentionRepository().setRemoved('u', 'e', 'work', true, NOW),
    ])

    expect(store.fact?.themes).toEqual(['rest'])
  })

  it('Given the removal commits first and no fact row exists, should write the fact without the removed key', async () => {
    await new LabelMentionRepository().setRemoved('u', 'e', 'work', true, NOW)

    const written = await new UserMemoryFactRepository().recordWithoutRemovedThemes({ ...input })

    expect(store.fact?.themes).toEqual(['rest'])
    expect(written.themes).toEqual(['rest'])
  })

  it('Given the tombstone read throws, should write nothing and reject', async () => {
    store.tombstoneReadFails = true

    await expect(new UserMemoryFactRepository().recordWithoutRemovedThemes({ ...input })).rejects.toThrow(
      'tombstone read failed',
    )

    expect(store.upserts).toBe(0)
    expect(store.fact).toBeNull()
  })

  it('Given a rewrite racing a removal, should end without the removed key', async () => {
    store.fact = { themes: ['work', 'rest'], keywords: [] }

    await Promise.all([
      new UserMemoryFactRepository().rewriteWithoutRemovedThemes('e', {
        keywords: ['sleep'],
        moodSignal: null,
        themes: ['work', 'rest'],
        openThread: null,
      }),
      new LabelMentionRepository().setRemoved('u', 'e', 'work', true, NOW),
    ])

    expect(store.fact?.themes).toEqual(['rest'])
  })
})
