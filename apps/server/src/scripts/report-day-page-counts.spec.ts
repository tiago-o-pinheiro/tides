import type { Prisma } from '@prisma/client'
import { describe, expect, it, vi } from 'vitest'
import {
  formatDayPageCounts,
  dayPageCountsClientFor,
  readDayPageCounts,
} from './report-day-page-counts'

const buildClient = () => {
  const count = vi.fn(async (args?: { where?: Record<string, unknown> }) => {
    const field = args?.where ? Object.keys(args.where)[0] : 'all'
    return { all: 9, chosenAt: 4, resumedAt: 2, droppedAt: 1, removedAt: 3 }[field as string] ?? 0
  })
  const groupBy = vi.fn(async (_args: unknown) => [{ moodEntryId: 'a' }, { moodEntryId: 'b' }])
  const fakePrisma = {
    entryReply: { count, groupBy },
    threadChoice: { count },
    labelMention: { count },
  } as unknown as Prisma.TransactionClient
  return { client: dayPageCountsClientFor(fakePrisma), count, groupBy }
}

describe('[readDayPageCounts]', () => {
  it('Given rows in the three tables, should return only numbers', async () => {
    const { client } = buildClient()

    const counts = await readDayPageCounts(client)

    expect(counts).toEqual({
      entriesWithReply: 2,
      replyTurns: 9,
      threadsKept: 4,
      threadsResumed: 2,
      threadsDropped: 1,
      mentionsWritten: 9,
      mentionsRemoved: 3,
    })
    expect(Object.values(counts).every((value) => typeof value === 'number')).toBe(true)
  })

  it('Given the queries, should never select or filter on a text column', async () => {
    const { client, count, groupBy } = buildClient()

    await readDayPageCounts(client)

    const textColumns = ['text', 'answer', 'mention', 'span', 'label', 'display', 'key']
    const issued = JSON.stringify([...count.mock.calls, ...groupBy.mock.calls])
    for (const column of textColumns) expect(issued).not.toContain(`"${column}"`)
    expect(groupBy.mock.calls[0]?.[0]).toEqual({ by: ['moodEntryId'], _count: { _all: true } })
    for (const call of count.mock.calls) expect(call[0] ?? {}).not.toHaveProperty('select')
  })

  it('Given counts, should print them without any content', () => {
    const lines = formatDayPageCounts({
      entriesWithReply: 2,
      replyTurns: 9,
      threadsKept: 4,
      threadsResumed: 2,
      threadsDropped: 1,
      mentionsWritten: 9,
      mentionsRemoved: 3,
    })

    expect(lines.join('\n')).toMatch(/entries with at least one reply\s+2/)
    expect(lines.join('\n')).toMatch(/label mentions removed\s+3/)
  })
})
