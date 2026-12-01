import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LabelPageCursor, LabelPageMention } from '../repositories/label-mention.repository'

const labelGetUnique = vi.hoisted(() => vi.fn())
const store = vi.hoisted(() => ({ rows: [] as unknown[] }))

vi.mock('../repositories/user-label.repository', () => ({
  UserLabelRepository: class {
    getUnique = labelGetUnique
  },
}))
vi.mock('../repositories/label-mention.repository', () => ({
  LabelMentionRepository: class {
    pageForLabel = async (_user: string, _label: string, after: LabelPageCursor | null, take: number) => {
      const sorted = (store.rows as LabelPageMention[])
        .slice()
        .sort((a, b) => b.capturedAt.getTime() - a.capturedAt.getTime() || a.id.localeCompare(b.id))
      const past = (row: LabelPageMention) =>
        after === null ||
        row.capturedAt.getTime() < after.capturedAt.getTime() ||
        (row.capturedAt.getTime() === after.capturedAt.getTime() && row.id > after.id)
      return sorted.filter(past).slice(0, take)
    }
  },
}))

const { GetLabelPageUseCase } = await import('./get-label-page.use-case')

const mention = (id: string, iso: string): LabelPageMention => ({
  id,
  span: `span ${id}`,
  capturedAt: new Date(iso),
  moodEntry: { id: `entry-${id}`, localDayKey: iso.slice(0, 10), moodSlot: 3, descriptor: 'calm', intensity: 2 },
})

describe('[GetLabelPageUseCase]', () => {
  beforeEach(() => {
    labelGetUnique.mockReset()
    labelGetUnique.mockResolvedValue({ id: 'l1', userId: 'user-1', kind: 'person', key: 'ana', display: 'Ana' })
    store.rows = []
  })

  it("Given another user's label, should throw NOT_FOUND", async () => {
    labelGetUnique.mockResolvedValue({ id: 'l1', userId: 'user-2', kind: 'person', key: 'ana', display: 'Ana' })
    await expect(new GetLabelPageUseCase().execute('user-1', 'l1', {})).rejects.toMatchObject({ statusCode: 404 })
  })

  it('Given a missing label, should throw NOT_FOUND', async () => {
    labelGetUnique.mockResolvedValue(null)
    await expect(new GetLabelPageUseCase().execute('user-1', 'l1', {})).rejects.toMatchObject({ statusCode: 404 })
  })

  it('Given a malformed cursor, should throw 400', async () => {
    await expect(new GetLabelPageUseCase().execute('user-1', 'l1', { cursor: '%%%' })).rejects.toMatchObject({
      statusCode: 400,
      code: 'INVALID_CURSOR',
    })
  })

  it('Given rows, should map the wire row and return the label header', async () => {
    store.rows = [mention('a', '2026-10-20T09:00:00.000Z')]

    const page = await new GetLabelPageUseCase().execute('user-1', 'l1', {})

    expect(page).toEqual({
      label: { labelId: 'l1', kind: 'person', key: 'ana', display: 'Ana' },
      rows: [
        {
          moodEntryId: 'entry-a',
          capturedAt: '2026-10-20T09:00:00.000Z',
          localDayKey: '2026-10-20',
          moodSlot: 3,
          descriptor: 'calm',
          intensity: 2,
          span: 'span a',
        },
      ],
      nextCursor: null,
    })
  })

  it('Given rows sharing one capturedAt, should page without a duplicate or a gap', async () => {
    const tie = '2026-10-20T09:00:00.000Z'
    store.rows = [
      mention('d', '2026-10-18T09:00:00.000Z'),
      mention('b', tie),
      mention('a', tie),
      mention('c', tie),
      mention('e', '2026-10-25T09:00:00.000Z'),
    ]
    const useCase = new GetLabelPageUseCase()

    const seen: string[] = []
    let cursor: string | undefined
    for (let guard = 0; guard < 10; guard += 1) {
      const page = await useCase.execute('user-1', 'l1', { limit: 2, ...(cursor ? { cursor } : {}) })
      expect(page.rows.length).toBeLessThanOrEqual(2)
      seen.push(...page.rows.map((row) => row.moodEntryId))
      if (page.nextCursor === null) break
      cursor = page.nextCursor
    }

    expect(seen).toEqual(['entry-e', 'entry-a', 'entry-b', 'entry-c', 'entry-d'])
  })

  it('Given exactly a full last page, should return no nextCursor', async () => {
    store.rows = [mention('a', '2026-10-20T09:00:00.000Z'), mention('b', '2026-10-19T09:00:00.000Z')]

    const page = await new GetLabelPageUseCase().execute('user-1', 'l1', { limit: 2 })

    expect(page.nextCursor).toBeNull()
  })
})
