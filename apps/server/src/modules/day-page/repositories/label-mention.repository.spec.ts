import { beforeEach, describe, expect, it, vi } from 'vitest'

const findMany = vi.hoisted(() => vi.fn())
const state = vi.hoisted(() => ({
  mention: null as null | { id: string; removedAt: Date | null; label: { kind: string; key: string } },
  fact: null as null | { themes: unknown },
  mentionUpdates: [] as unknown[],
  factUpdates: [] as unknown[],
}))

vi.mock('../../../services/db/prisma', () => {
  const tx = {
    $queryRaw: async () => [],
    labelMention: {
      findFirst: async () => state.mention,
      update: async (args: { data: { removedAt: Date | null } }) => {
        state.mentionUpdates.push(args.data)
        if (state.mention) state.mention.removedAt = args.data.removedAt
      },
    },
    userMemoryFact: {
      findUnique: async () => state.fact,
      update: async (args: { data: { themes: unknown } }) => {
        state.factUpdates.push(args.data.themes)
        state.fact = { themes: args.data.themes }
      },
    },
  }
  return { prisma: { labelMention: { findMany }, $transaction: (fn: (t: typeof tx) => unknown) => fn(tx) } }
})

const { LabelMentionRepository } = await import('./label-mention.repository')

const NOW = new Date('2026-10-27T10:00:00.000Z')

describe('[LabelMentionRepository]', () => {
  beforeEach(() => {
    findMany.mockReset()
    state.mention = null
    state.fact = null
    state.mentionUpdates = []
    state.factUpdates = []
  })

  describe('setRemoved', () => {
    it('Given a label not on the entry, should report false and write nothing', async () => {
      expect(await new LabelMentionRepository().setRemoved('u', 'e', 'l', true, NOW)).toBe(false)
      expect(state.mentionUpdates).toEqual([])
    })

    it('Given a theme, should tombstone the mention and drop its key from fact.themes, then restore both', async () => {
      state.mention = { id: 'm', removedAt: null, label: { kind: 'theme', key: 'work' } }
      state.fact = { themes: ['family', 'work'] }
      const repository = new LabelMentionRepository()

      await repository.setRemoved('u', 'e', 'l', true, NOW)
      expect(state.mention.removedAt).toEqual(NOW)
      expect(state.fact).toEqual({ themes: ['family'] })

      await repository.setRemoved('u', 'e', 'l', false, NOW)
      expect(state.mention.removedAt).toBeNull()
      expect(state.fact).toEqual({ themes: ['family', 'work'] })
    })

    it('Given a theme removed twice, should keep the first removedAt and the same themes', async () => {
      const first = new Date('2026-10-26T10:00:00.000Z')
      state.mention = { id: 'm', removedAt: first, label: { kind: 'theme', key: 'work' } }
      state.fact = { themes: ['family'] }

      await new LabelMentionRepository().setRemoved('u', 'e', 'l', true, NOW)

      expect(state.mention.removedAt).toEqual(first)
      expect(state.fact).toEqual({ themes: ['family'] })
    })

    it('Given a theme already present, should not duplicate it on undo', async () => {
      state.mention = { id: 'm', removedAt: NOW, label: { kind: 'theme', key: 'work' } }
      state.fact = { themes: ['work'] }

      await new LabelMentionRepository().setRemoved('u', 'e', 'l', false, NOW)

      expect(state.fact).toEqual({ themes: ['work'] })
    })

    it('Given a person, should touch only the mention', async () => {
      state.mention = { id: 'm', removedAt: null, label: { kind: 'person', key: 'ana' } }
      state.fact = { themes: ['work'] }

      await new LabelMentionRepository().setRemoved('u', 'e', 'l', true, NOW)

      expect(state.mention.removedAt).toEqual(NOW)
      expect(state.factUpdates).toEqual([])
    })
  })

  describe('pageForLabel', () => {
    it('Given a cursor, should key on capturedAt then id and read only live mentions on unflagged entries', async () => {
      findMany.mockResolvedValue([])
      const after = { capturedAt: NOW, id: 'm5' }

      await new LabelMentionRepository().pageForLabel('u', 'l', after, 21)

      const args = findMany.mock.calls[0]?.[0]
      expect(args.where).toMatchObject({
        userId: 'u',
        labelId: 'l',
        removedAt: null,
        staleAt: null,
        moodEntry: { safetyFlag: false },
        OR: [{ capturedAt: { lt: NOW } }, { capturedAt: NOW, id: { gt: 'm5' } }],
      })
      expect(args.orderBy).toEqual([{ capturedAt: 'desc' }, { id: 'asc' }])
      expect(args.take).toBe(21)
    })
  })
})
