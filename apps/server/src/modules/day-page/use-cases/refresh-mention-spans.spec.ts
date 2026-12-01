import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { EntryMentionText, MentionSpanPlan } from '../repositories/label-mention.repository'

type StoredMention = EntryMentionText & { span: string }

const db = vi.hoisted(() => ({
  reflection: '',
  mentions: [] as Array<{ id: string; mention: string; span: string; staleAt: Date | null }>,
  lockTail: Promise.resolve() as Promise<void>,
  failWith: null as Error | null,
}))

vi.mock('../repositories/label-mention.repository', () => ({
  LabelMentionRepository: class {
    refreshFromStoredReflection = async (
      _moodEntryId: string,
      planFor: (reflection: string, mentions: EntryMentionText[]) => MentionSpanPlan,
      staleAt: Date,
    ) => {
      if (db.failWith) throw db.failWith
      const previous = db.lockTail
      let release: () => void = () => undefined
      db.lockTail = new Promise<void>((resolve) => {
        release = resolve
      })
      await previous
      try {
        const { refreshed, staled } = planFor(
          db.reflection,
          db.mentions.map(({ id, mention, staleAt: stale }) => ({ id, mention, staleAt: stale })),
        )
        for (const change of refreshed) {
          const row = db.mentions.find((candidate) => candidate.id === change.id)
          if (row) Object.assign(row, { mention: change.mention, span: change.span, staleAt: null })
        }
        for (const id of staled) {
          const row = db.mentions.find((candidate) => candidate.id === id)
          if (row) row.staleAt = staleAt
        }
      } finally {
        release()
      }
    }
  },
}))

import { RefreshMentionSpans } from './refresh-mention-spans'

const mention = (overrides: Partial<StoredMention> = {}): StoredMention => ({
  id: 'm1',
  mention: 'mi hermana',
  span: '',
  staleAt: null,
  ...overrides,
})

const run = (stored: string) => {
  db.reflection = stored
  return new RefreshMentionSpans().execute({ moodEntryId: 'entry-1' })
}

describe('[RefreshMentionSpans]', () => {
  beforeEach(() => {
    db.reflection = ''
    db.mentions = []
    db.lockTail = Promise.resolve()
    db.failWith = null
  })

  it('Given a mention removed from the text, should set staleAt', async () => {
    db.mentions = [mention()]
    await run('Hoy salí a caminar.')
    expect(db.mentions[0]?.staleAt).toBeInstanceOf(Date)
  })

  it('Given a stale mention restored in the text, should clear staleAt and recompute the span', async () => {
    db.mentions = [mention({ staleAt: new Date() })]
    await run('Hablé con mi hermana.')
    expect(db.mentions[0]).toMatchObject({ span: 'Hablé con mi hermana.', staleAt: null })
  })

  it('Given a moved sentence, should recompute the span', async () => {
    db.mentions = [mention()]
    await run('Estoy cansada. Hablé con mi hermana.')
    expect(db.mentions[0]?.span).toBe('Hablé con mi hermana.')
  })

  it('Given a blank reflection, should stale every mention', async () => {
    db.mentions = [mention(), mention({ id: 'm2', mention: 'trabajo' })]
    await run('   ')
    expect(db.mentions.every((row) => row.staleAt instanceof Date)).toBe(true)
  })

  it('Given an already stale mention still missing, should keep its original staleAt', async () => {
    const original = new Date('2026-01-01')
    db.mentions = [mention({ staleAt: original })]
    await run('Nada.')
    expect(db.mentions[0]?.staleAt).toBe(original)
  })

  it('Given only the case of a mention changed, should store the mention as it now reads in the text', async () => {
    db.mentions = [mention({ mention: 'Marta' })]
    await run('Hoy llamé a marta.')
    expect(db.mentions[0]).toMatchObject({ mention: 'marta', span: 'Hoy llamé a marta.', staleAt: null })
  })

  it('Given a refresh that started before a later edit removed the mention, should still end stale', async () => {
    db.mentions = [mention({ mention: 'Marta' })]
    const earlierRefresh = new RefreshMentionSpans().execute({ moodEntryId: 'entry-1' })
    db.reflection = 'Hoy salí sola.'
    const laterRefresh = new RefreshMentionSpans().execute({ moodEntryId: 'entry-1' })
    await Promise.all([earlierRefresh, laterRefresh])
    expect(db.mentions[0]?.staleAt).toBeInstanceOf(Date)
  })

  it('Given the repository throws, should log and not reject', async () => {
    db.failWith = new Error('db down')
    const warn = vi.fn()
    await expect(new RefreshMentionSpans().execute({ moodEntryId: 'e', log: { warn } as never })).resolves.toBeUndefined()
    expect(warn).toHaveBeenCalled()
  })
})
