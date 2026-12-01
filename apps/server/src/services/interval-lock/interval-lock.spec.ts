import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Prisma } from '@prisma/client'
import type { FastifyBaseLogger } from 'fastify'

const mocks = vi.hoisted(() => ({
  updateMany: vi.fn(),
  create: vi.fn(),
}))

vi.mock('../db/prisma', () => ({
  prisma: {
    oneOffRun: {
      updateMany: mocks.updateMany,
      create: mocks.create,
    },
  },
}))

import { claimIntervalTick, holdIntervalLock } from './interval-lock'

const LOCK_ID = 'test-lock'
const LOCK_TTL_MS = 10 * 60 * 1000

const logStub = (): FastifyBaseLogger =>
  ({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }) as unknown as FastifyBaseLogger

const uniqueConstraintError = (): Prisma.PrismaClientKnownRequestError =>
  new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: 'test',
  })

describe('[claimIntervalTick]', () => {
  beforeEach(() => {
    mocks.updateMany.mockReset()
    mocks.create.mockReset()
  })

  it('Given no existing lock row and updateMany reclaims none, should create the row and return true', async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 })
    mocks.create.mockResolvedValue({ id: LOCK_ID })

    const result = await claimIntervalTick(logStub(), LOCK_ID, LOCK_TTL_MS)

    expect(result).toBe(true)
    expect(mocks.create).toHaveBeenCalledWith({ data: { id: LOCK_ID } })
  })

  it('Given updateMany reclaims a stale lock, should return true without creating', async () => {
    mocks.updateMany.mockResolvedValue({ count: 1 })

    const result = await claimIntervalTick(logStub(), LOCK_ID, LOCK_TTL_MS)

    expect(result).toBe(true)
    expect(mocks.create).not.toHaveBeenCalled()
  })

  it('Given create collides on a unique constraint (another process won), should return false', async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 })
    mocks.create.mockRejectedValue(uniqueConstraintError())

    const result = await claimIntervalTick(logStub(), LOCK_ID, LOCK_TTL_MS)

    expect(result).toBe(false)
  })

  it('Given create fails for any other reason, should log and return false', async () => {
    const log = logStub()
    mocks.updateMany.mockResolvedValue({ count: 0 })
    mocks.create.mockRejectedValue(new Error('db down'))

    const result = await claimIntervalTick(log, LOCK_ID, LOCK_TTL_MS)

    expect(result).toBe(false)
    expect(log.error).toHaveBeenCalled()
  })

  it('Given two distinct lock ids, should scope the reclaim query to each id independently', async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 })
    mocks.create.mockResolvedValue({})

    await claimIntervalTick(logStub(), 'lock-a', LOCK_TTL_MS)
    await claimIntervalTick(logStub(), 'lock-b', LOCK_TTL_MS)

    expect(mocks.create).toHaveBeenNthCalledWith(1, { data: { id: 'lock-a' } })
    expect(mocks.create).toHaveBeenNthCalledWith(2, { data: { id: 'lock-b' } })
  })
})

describe('[holdIntervalLock]', () => {
  beforeEach(() => {
    mocks.updateMany.mockReset()
  })

  it('Given a lock id, should refresh startedAt for that row', async () => {
    mocks.updateMany.mockResolvedValue({ count: 1 })

    await holdIntervalLock(LOCK_ID)

    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: LOCK_ID },
      data: { startedAt: expect.any(Date) },
    })
  })
})
