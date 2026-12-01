import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Prisma } from '@prisma/client'
import { WeeklySkyImageRepository } from './weekly-sky-image.repository'

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  findUnique: vi.fn(),
  updateMany: vi.fn(),
}))

vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    weeklySkyImage: {
      create: mocks.create,
      findUnique: mocks.findUnique,
      updateMany: mocks.updateMany,
    },
  },
}))

const WEEK = '2026-11-02'
const NOW = new Date('2026-11-05T12:00:00Z')
const minutesAgo = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000)
const minutesAhead = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000)

const uniqueViolation = () =>
  new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: 'test',
  })

const row = (overrides: Record<string, unknown>) => ({
  weekKey: WEEK,
  status: 'failed',
  attempts: 1,
  nextAttemptAt: null,
  claimedAt: null,
  ...overrides,
})

const repository = new WeeklySkyImageRepository()

describe('[WeeklySkyImageRepository.claim]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given no row, should create a generating row with attempt 1 and claim it', async () => {
    mocks.create.mockResolvedValue({})

    await expect(repository.claim(WEEK, NOW)).resolves.toEqual({ claimed: true, attempts: 1 })
    expect(mocks.create).toHaveBeenCalledWith({
      data: { weekKey: WEEK, status: 'generating', attempts: 1, claimedAt: NOW },
    })
    expect(mocks.updateMany).not.toHaveBeenCalled()
  })

  it('Given a create failure other than a unique violation, should rethrow it', async () => {
    mocks.create.mockRejectedValue(new Error('connection lost'))

    await expect(repository.claim(WEEK, NOW)).rejects.toThrow('connection lost')
  })

  it.each(['ready', 'withdrawn'])('Given a %s row, should skip without writing', async (status) => {
    mocks.create.mockRejectedValue(uniqueViolation())
    mocks.findUnique.mockResolvedValue(row({ status }))

    await expect(repository.claim(WEEK, NOW)).resolves.toEqual({ claimed: false })
    expect(mocks.updateMany).not.toHaveBeenCalled()
  })

  it('Given a fresh generating row, should skip', async () => {
    mocks.create.mockRejectedValue(uniqueViolation())
    mocks.findUnique.mockResolvedValue(row({ status: 'generating', claimedAt: minutesAgo(14) }))

    await expect(repository.claim(WEEK, NOW)).resolves.toEqual({ claimed: false })
    expect(mocks.updateMany).not.toHaveBeenCalled()
  })

  it('Given a stale generating row, should take it over with a compare-and-set on status and attempts', async () => {
    mocks.create.mockRejectedValue(uniqueViolation())
    mocks.findUnique.mockResolvedValue(
      row({ status: 'generating', attempts: 2, claimedAt: minutesAgo(15) }),
    )
    mocks.updateMany.mockResolvedValue({ count: 1 })

    await expect(repository.claim(WEEK, NOW)).resolves.toEqual({ claimed: true, attempts: 3 })
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { weekKey: WEEK, status: 'generating', attempts: 2 },
      data: { status: 'generating', attempts: { increment: 1 }, claimedAt: NOW },
    })
  })

  it('Given a failed row due for retry, should take it over', async () => {
    mocks.create.mockRejectedValue(uniqueViolation())
    mocks.findUnique.mockResolvedValue(row({ attempts: 1, nextAttemptAt: minutesAgo(1) }))
    mocks.updateMany.mockResolvedValue({ count: 1 })

    await expect(repository.claim(WEEK, NOW)).resolves.toEqual({ claimed: true, attempts: 2 })
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { weekKey: WEEK, status: 'failed', attempts: 1 },
      data: { status: 'generating', attempts: { increment: 1 }, claimedAt: NOW },
    })
  })

  it('Given a failed row still inside its backoff, should skip', async () => {
    mocks.create.mockRejectedValue(uniqueViolation())
    mocks.findUnique.mockResolvedValue(row({ nextAttemptAt: minutesAhead(10) }))

    await expect(repository.claim(WEEK, NOW)).resolves.toEqual({ claimed: false })
    expect(mocks.updateMany).not.toHaveBeenCalled()
  })

  it('Given a failed row with 4 attempts, should skip for good', async () => {
    mocks.create.mockRejectedValue(uniqueViolation())
    mocks.findUnique.mockResolvedValue(row({ attempts: 4, nextAttemptAt: minutesAgo(600) }))

    await expect(repository.claim(WEEK, NOW)).resolves.toEqual({ claimed: false })
    expect(mocks.updateMany).not.toHaveBeenCalled()
  })

  it('Given a stale generating row at 4 attempts, should skip', async () => {
    mocks.create.mockRejectedValue(uniqueViolation())
    mocks.findUnique.mockResolvedValue(
      row({ status: 'generating', attempts: 4, claimedAt: minutesAgo(60) }),
    )

    await expect(repository.claim(WEEK, NOW)).resolves.toEqual({ claimed: false })
  })

  it('Given a concurrent caller that wins the compare-and-set, should lose with count 0', async () => {
    mocks.create.mockRejectedValue(uniqueViolation())
    mocks.findUnique.mockResolvedValue(row({ nextAttemptAt: minutesAgo(1) }))
    mocks.updateMany.mockResolvedValue({ count: 0 })

    await expect(repository.claim(WEEK, NOW)).resolves.toEqual({ claimed: false })
  })

  it('Given the row vanishing between create and read, should skip', async () => {
    mocks.create.mockRejectedValue(uniqueViolation())
    mocks.findUnique.mockResolvedValue(null)

    await expect(repository.claim(WEEK, NOW)).resolves.toEqual({ claimed: false })
  })
})

describe('[WeeklySkyImageRepository reads]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given getStatus, should select no image bytes', async () => {
    mocks.findUnique.mockResolvedValue(null)

    await repository.getStatus(WEEK)

    const call = mocks.findUnique.mock.calls[0]?.[0]
    expect(call.where).toEqual({ weekKey: WEEK })
    expect(call.select.status).toBe(true)
    expect(call.select.image).toBeUndefined()
  })

  it('Given getImage, should select the bytes', async () => {
    mocks.findUnique.mockResolvedValue(null)

    await repository.getImage(WEEK)

    expect(mocks.findUnique.mock.calls[0]?.[0].select.image).toBe(true)
  })
})

describe('[WeeklySkyImageRepository writes]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given markReady, should only move a generating row so a ready one is never overwritten', async () => {
    mocks.updateMany.mockResolvedValue({ count: 1 })

    await expect(
      repository.markReady(WEEK, Buffer.from('webp-bytes'), {
        contentType: 'image/webp',
        width: 1536,
        height: 1024,
        sha8: 'abcd1234',
        promptText: 'a prompt',
        snapshotJson: { weekKey: WEEK },
        model: 'gpt-image-2',
        now: NOW,
      }),
    ).resolves.toBe(true)

    const call = mocks.updateMany.mock.calls[0]?.[0]
    expect(call.where).toEqual({ weekKey: WEEK, status: 'generating' })
    expect(call.data).toMatchObject({
      status: 'ready',
      byteLength: 10,
      sha8: 'abcd1234',
      model: 'gpt-image-2',
      readyAt: NOW,
      nextAttemptAt: null,
      lastError: null,
    })
  })

  it('Given markReady on a row that is no longer generating, should report false', async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 })

    await expect(
      repository.markReady(WEEK, Buffer.from('x'), {
        contentType: 'image/webp',
        width: 1,
        height: 1,
        sha8: 'abcd1234',
        promptText: 'p',
        snapshotJson: {},
        model: 'm',
        now: NOW,
      }),
    ).resolves.toBe(false)
  })

  it('Given markFailed, should set failed with a truncated error and the next attempt time', async () => {
    mocks.updateMany.mockResolvedValue({ count: 1 })
    const next = minutesAhead(30)

    await repository.markFailed(WEEK, 'x'.repeat(900), next)

    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { weekKey: WEEK, status: 'generating' },
      data: { status: 'failed', lastError: 'x'.repeat(500), nextAttemptAt: next },
    })
  })
})
