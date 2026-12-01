import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import { runWeeklySkyImageSweepTick, weeklySkyImageKeysAt } from './weekly-sky-image-sweep'

const mocks = vi.hoisted(() => ({
  claimTick: vi.fn(),
  holdLock: vi.fn(),
  ensure: vi.fn(),
}))

vi.mock('../interval-lock/interval-lock', () => ({
  claimIntervalTick: mocks.claimTick,
  holdIntervalLock: mocks.holdLock,
}))

vi.mock('../../modules/weekly-sky-image/use-cases/ensure-weekly-sky-image.use-case', () => ({
  ensureWeeklySkyImage: mocks.ensure,
}))

const log = (): FastifyBaseLogger =>
  ({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }) as unknown as FastifyBaseLogger

describe('[weeklySkyImageKeysAt]', () => {
  it('Given a Wednesday, should return only the current Monday key', () => {
    expect(weeklySkyImageKeysAt(new Date('2026-11-04T12:00:00Z'))).toEqual(['2026-11-02'])
  })

  it('Given a Monday at midnight, should return that Monday', () => {
    expect(weeklySkyImageKeysAt(new Date('2026-11-02T00:00:00Z'))).toEqual(['2026-11-02'])
  })

  it('Given a Sunday night, should still key the week that began on Monday', () => {
    expect(weeklySkyImageKeysAt(new Date('2026-11-08T23:59:59Z'))).toEqual([
      '2026-11-02',
      '2026-11-09',
    ])
  })

  it('Given Friday one second before 12:00Z, should not yet include next week', () => {
    expect(weeklySkyImageKeysAt(new Date('2026-11-06T11:59:59Z'))).toEqual(['2026-11-02'])
  })

  it('Given Friday exactly 12:00Z, should include the next Monday', () => {
    expect(weeklySkyImageKeysAt(new Date('2026-11-06T12:00:00Z'))).toEqual([
      '2026-11-02',
      '2026-11-09',
    ])
  })

  it('Given a year boundary, should roll the next key over the new year', () => {
    expect(weeklySkyImageKeysAt(new Date('2026-12-28T12:00:00Z'))).toEqual(['2026-12-28'])
    expect(weeklySkyImageKeysAt(new Date('2026-12-26T12:00:00Z'))).toEqual([
      '2026-12-21',
      '2026-12-28',
    ])
    expect(weeklySkyImageKeysAt(new Date('2027-01-01T12:00:00Z'))).toEqual([
      '2026-12-28',
      '2027-01-04',
    ])
  })
})

describe('[runWeeklySkyImageSweepTick]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.claimTick.mockResolvedValue(true)
    mocks.holdLock.mockResolvedValue(undefined)
    mocks.ensure.mockResolvedValue('ready')
  })

  it('Given another instance holds the lock, should ensure nothing', async () => {
    mocks.claimTick.mockResolvedValue(false)

    await runWeeklySkyImageSweepTick(log(), new Date('2026-11-06T12:00:00Z'))

    expect(mocks.claimTick).toHaveBeenCalledWith(
      expect.anything(),
      'weekly-sky-image-lock',
      20 * 60 * 1000,
    )
    expect(mocks.ensure).not.toHaveBeenCalled()
  })

  it('Given the lock and a Friday noon, should ensure the current and next week in order', async () => {
    const now = new Date('2026-11-06T12:00:00Z')

    await runWeeklySkyImageSweepTick(log(), now)

    expect(mocks.ensure.mock.calls.map((call) => call[0])).toEqual(['2026-11-02', '2026-11-09'])
    expect(mocks.holdLock).toHaveBeenCalledTimes(2)
  })

  it('Given a Tuesday, should backfill only the current week', async () => {
    await runWeeklySkyImageSweepTick(log(), new Date('2026-11-03T08:00:00Z'))

    expect(mocks.ensure.mock.calls.map((call) => call[0])).toEqual(['2026-11-02'])
  })
})
