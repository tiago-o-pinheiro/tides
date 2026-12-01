import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'
const spies = vi.hoisted(() => ({
  dream: vi.fn(),
  dreams: vi.fn(),
  days: vi.fn(),
  mentions: vi.fn(),
  setRemoved: vi.fn(),
  cards: vi.fn(),
}))
vi.mock('../repositories/dream-entry.repository', () => ({
  DreamEntryRepository: class {
    getUnique = spies.dream
    getMany = spies.dreams
  },
}))
vi.mock('../repositories/dream-label-mention.repository', () => ({
  DreamLabelMentionRepository: class {
    liveForDreams = spies.mentions
    setRemoved = spies.setRemoved
  },
}))
vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryInclude: {},
  MoodEntryRepository: class {
    getMany = spies.days
  },
}))
vi.mock('../../diary/use-cases/diary-cards', () => ({ diaryCards: spies.cards }))
import { GetDreamPageUseCase } from './get-dream-page.use-case'
import { GetDreamEntriesUseCase } from './get-dream-entries.use-case'
import { SetDreamLabelRemovedUseCase } from './set-dream-label-removed.use-case'
import { dreamCursor, decodeDreamCursor } from './_dream-cursor'
import { dreamTextHash } from './_dream-memory-gates'
FormatRegistry.Set('date', (s) => /^\d{4}-\d{2}-\d{2}$/.test(s))
FormatRegistry.Set('date-time', (s) => Number.isFinite(Date.parse(s)))
const date = new Date('2026-03-29T06:00:00Z')
const row = {
  id: 'dream',
  userId: 'owner',
  text: 'Ana came by.',
  capturedAt: date,
  localDayKey: '2026-03-29',
  createdAt: date,
  updatedAt: date,
  descriptor: 'quiet',
  moodSlot: 2,
  safetyFlag: null,
  labelledTextHash: null,
}
beforeEach(() => {
  for (const spy of Object.values(spies)) spy.mockReset()
  spies.dream.mockResolvedValue(row)
  spies.dreams.mockResolvedValue([row])
  spies.days.mockResolvedValue([])
  spies.mentions.mockResolvedValue([])
  spies.cards.mockResolvedValue(new Map())
  spies.setRemoved.mockResolvedValue(true)
})
describe('dream archive and page reads', () => {
  it.each(['page', 'correction'] as const)(
    'returns 404 for a foreign dream on %s',
    async (kind) => {
      spies.dream.mockResolvedValue({ ...row, userId: 'foreign' })
      const result =
        kind === 'page'
          ? new GetDreamPageUseCase().execute('owner', row.id)
          : new SetDreamLabelRemovedUseCase().execute('owner', row.id, 'label', true)
      await expect(result).rejects.toMatchObject({ statusCode: 404 })
      expect(spies.mentions).not.toHaveBeenCalled()
      expect(spies.setRemoved).not.toHaveBeenCalled()
    },
  )
  it('uses civil D−1 and D even over DST, omitting an absent persisted neighbor', async () => {
    spies.days.mockResolvedValue([{ ...row, id: 'day', localDayKey: '2026-03-28', intensity: 3 }])
    const page = await new GetDreamPageUseCase().execute('owner', row.id)
    expect(spies.days.mock.calls[0]![0]).toMatchObject({
      where: { userId: 'owner', localDayKey: { in: ['2026-03-28', '2026-03-29'] } },
      take: 2,
    })
    expect(page.before?.moodEntryId).toBe('day')
    expect(page.after).toBeNull()
    expect(page.extractionState).toBe('unavailable')
  })
  it('keeps a flagged dream readable while suppressing labels and extraction', async () => {
    spies.dream.mockResolvedValue({ ...row, safetyFlag: true })
    const page = await new GetDreamPageUseCase().execute('owner', row.id)
    expect(page.dream.text).toBe(row.text)
    expect(page.support).toBe(true)
    expect(page.labels).toEqual([])
    expect(page.extractionState).toBe('blocked')
  })
  it('recognizes completed empty-label extraction without enqueueing on a read', async () => {
    spies.dream.mockResolvedValue({ ...row, labelledTextHash: dreamTextHash(row.text) })
    expect((await new GetDreamPageUseCase().execute('owner', row.id)).extractionState).toBe('done')
  })
  it('batches live labels, validates spans and leaves the legacy list plain', async () => {
    const mention = {
      dreamEntryId: row.id,
      span: row.text,
      mention: 'Ana',
      label: { id: 'l', kind: 'person', key: 'ana', display: 'Ana' },
      dreamEntry: { text: row.text },
    }
    spies.mentions.mockResolvedValue([mention, { ...mention, span: 'an obsolete span' }])
    const result = await new GetDreamEntriesUseCase().execute('owner', {
      withLabels: true,
      limit: 30,
    })
    expect(spies.mentions).toHaveBeenCalledExactlyOnceWith('owner', ['dream'])
    expect(result[0]!.labels).toHaveLength(1)
    expect(result[0]!.support).toBe(false)
    spies.mentions.mockClear()
    const old = await new GetDreamEntriesUseCase().execute('owner', {})
    expect(old[0]).not.toHaveProperty('labels')
    expect(old[0]).not.toHaveProperty('support')
    expect(spies.mentions).not.toHaveBeenCalled()
  })
  it('combines the inclusive range with exclusive (day,id) keyset bounds', async () => {
    const cursor = dreamCursor('owner', '2026-04-01', 'last')
    await new GetDreamEntriesUseCase().execute('owner', {
      from: '2026-03-01',
      to: '2026-04-10',
      cursor,
      limit: 1,
    })
    expect(spies.dreams.mock.calls[0]![0]).toMatchObject({
      where: {
        userId: 'owner',
        localDayKey: { gte: '2026-03-01', lte: '2026-04-10' },
        AND: [
          {
            OR: [
              { localDayKey: { lt: '2026-04-01' } },
              { localDayKey: '2026-04-01', id: { gt: 'last' } },
            ],
          },
        ],
      },
      orderBy: [{ localDayKey: 'desc' }, { id: 'asc' }],
      take: 1,
    })
    expect(() => decodeDreamCursor('foreign', cursor)).toThrow()
  })
  it('does not mutate or fabricate an absent/foreign label correction', async () => {
    spies.setRemoved.mockResolvedValue(false)
    await expect(
      new SetDreamLabelRemovedUseCase().execute('owner', row.id, 'foreign-label', true),
    ).rejects.toMatchObject({ statusCode: 404 })
  })
})
