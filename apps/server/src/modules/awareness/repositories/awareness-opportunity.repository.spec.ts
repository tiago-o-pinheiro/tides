import { beforeEach, describe, expect, it, vi } from 'vitest'

const opportunity = vi.hoisted(() => ({
  findMany: vi.fn(),
  createMany: vi.fn(),
  updateMany: vi.fn(),
}))

vi.mock('../../../services/db/prisma', () => ({ prisma: { awarenessOpportunity: opportunity } }))

const { PrismaAwarenessOpportunityRepository } = await import('./awareness-opportunity.repository')

beforeEach(() => {
  opportunity.findMany.mockReset().mockResolvedValue([])
  opportunity.createMany.mockReset().mockResolvedValue({ count: 1 })
  opportunity.updateMany.mockReset().mockResolvedValue({ count: 1 })
})

describe('[PrismaAwarenessOpportunityRepository]', () => {
  it('Given a type and a since-day, should read that user rows from that day on', async () => {
    opportunity.findMany.mockResolvedValue([{ key: 'k', type: 'echoes_card', localDay: '2026-10-01' }])

    const shows = await new PrismaAwarenessOpportunityRepository().loadShows('user-1', 'echoes_card', '2026-04-21')

    expect(opportunity.findMany.mock.calls[0]?.[0].where).toEqual({
      userId: 'user-1',
      type: 'echoes_card',
      localDay: { gte: '2026-04-21' },
    })
    expect(shows).toEqual([{ key: 'k', type: 'echoes_card', localDay: '2026-10-01' }])
  })

  it('Given a shown mark, should insert it ignoring duplicates so an acted row is never reset', async () => {
    await new PrismaAwarenessOpportunityRepository().recordShown('user-1', {
      type: 'echoes_card',
      key: 'k',
      localDay: '2026-10-18',
    })

    expect(opportunity.createMany).toHaveBeenCalledWith({
      data: [{ userId: 'user-1', key: 'k', type: 'echoes_card', localDay: '2026-10-18', status: 'shown' }],
      skipDuplicates: true,
    })
  })

  it('Given an acted mark, should update only that user row for that key, type and day', async () => {
    await new PrismaAwarenessOpportunityRepository().markActed('user-1', {
      type: 'echoes_card',
      key: 'k',
      localDay: '2026-10-18',
    })

    expect(opportunity.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', type: 'echoes_card', key: 'k', localDay: '2026-10-18' },
      data: { status: 'acted' },
    })
  })
})
