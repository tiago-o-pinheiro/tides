import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ findUnique: vi.fn(), upsert: vi.fn() }))

vi.mock('../../../services/db/prisma', () => ({ prisma: { awarenessState: state } }))

const { PrismaAwarenessStateRepository } = await import('./awareness-state.repository')

beforeEach(() => {
  state.findUnique.mockReset().mockResolvedValue(null)
  state.upsert.mockReset().mockResolvedValue(undefined)
})

describe('[PrismaAwarenessStateRepository]', () => {
  it('Given a user, should read their single row by primary key', async () => {
    await new PrismaAwarenessStateRepository().load('user-1')

    expect(state.findUnique.mock.calls[0]?.[0].where).toEqual({ userId: 'user-1' })
  })

  it('Given a patch, should upsert only the fields it names', async () => {
    await new PrismaAwarenessStateRepository().save('user-1', { associationsRunDay: '2026-10-18' })

    expect(state.upsert).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      create: { userId: 'user-1', associationsRunDay: '2026-10-18' },
      update: { associationsRunDay: '2026-10-18' },
    })
  })
})
