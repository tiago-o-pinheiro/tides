import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const {
  getTransitSnapshotSpy,
  getMeanNodeSpy,
  detectMercuryCycleSpy,
  findLunationInstantSpy,
  findNearestSyzygySpy,
} = vi.hoisted(() => ({
  getTransitSnapshotSpy: vi.fn(),
  getMeanNodeSpy: vi.fn(),
  detectMercuryCycleSpy: vi.fn(),
  findLunationInstantSpy: vi.fn(),
  findNearestSyzygySpy: vi.fn(),
}))

vi.mock('@tides/astro', () => ({
  getTransitSnapshot: getTransitSnapshotSpy,
  getMeanNode: getMeanNodeSpy,
  detectMercuryCycle: detectMercuryCycleSpy,
  findLunationInstant: findLunationInstantSpy,
  findNearestSyzygy: findNearestSyzygySpy,
}))

import {
  fifteenMinuteBucketKey,
  utcDayBucketKey,
  getCachedTransitSnapshot,
  getCachedNextDaySnapshot,
  getCachedMeanNode,
  getCachedMercuryCycle,
  getCachedLunationInstant,
  getCachedNearestSyzygy,
  resetSkyCache,
} from './sky-cache'

const SNAPSHOT_STUB = {
  capturedAt: '2026-07-01T12:03:00.000Z',
  positions: { moon: { sign: 'Aries', degree: 5 } },
}

describe('[sky-cache] bucket keys', () => {
  it('Given instants inside the same 15-minute UTC window, should produce the same bucket key', () => {
    expect(fifteenMinuteBucketKey(new Date('2026-07-01T12:00:00.000Z'))).toBe(
      '2026-07-01T12:00:00.000Z',
    )
    expect(fifteenMinuteBucketKey(new Date('2026-07-01T12:14:59.999Z'))).toBe(
      '2026-07-01T12:00:00.000Z',
    )
  })

  it('Given an instant on a 15-minute boundary, should start a new bucket', () => {
    expect(fifteenMinuteBucketKey(new Date('2026-07-01T12:15:00.000Z'))).toBe(
      '2026-07-01T12:15:00.000Z',
    )
  })

  it('Given instants across a UTC midnight, should produce different day keys', () => {
    expect(utcDayBucketKey(new Date('2026-07-01T23:59:59.999Z'))).toBe('2026-07-01')
    expect(utcDayBucketKey(new Date('2026-07-02T00:00:00.000Z'))).toBe('2026-07-02')
  })
})

describe('[sky-cache] transit snapshot memo', () => {
  beforeEach(() => {
    resetSkyCache()
    getTransitSnapshotSpy.mockReset().mockReturnValue(SNAPSHOT_STUB)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given two reads inside one bucket, should compute once', () => {
    const first = getCachedTransitSnapshot(new Date('2026-07-01T12:03:00.000Z'))
    const second = getCachedTransitSnapshot(new Date('2026-07-01T12:14:00.000Z'))

    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(1)
    expect(getTransitSnapshotSpy).toHaveBeenCalledWith(
      new Date('2026-07-01T12:03:00.000Z'),
    )
    expect(first).toBe(SNAPSHOT_STUB)
    expect(second).toBe(SNAPSHOT_STUB)
  })

  it('Given a read in the next bucket, should keep the previous bucket cached (hits stay hits)', () => {
    vi.useFakeTimers()

    vi.setSystemTime(new Date('2026-07-01T12:03:00.000Z'))
    getCachedTransitSnapshot(new Date('2026-07-01T12:03:00.000Z'))
    vi.setSystemTime(new Date('2026-07-01T12:16:00.000Z'))
    getCachedTransitSnapshot(new Date('2026-07-01T12:16:00.000Z'))
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(2)

    getCachedTransitSnapshot(new Date('2026-07-01T12:04:00.000Z'))
    getCachedTransitSnapshot(new Date('2026-07-01T12:17:00.000Z'))
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a read two buckets later, should have evicted the oldest entry', () => {
    vi.useFakeTimers()

    vi.setSystemTime(new Date('2026-07-01T12:03:00.000Z'))
    getCachedTransitSnapshot(new Date('2026-07-01T12:03:00.000Z'))
    vi.setSystemTime(new Date('2026-07-01T12:16:00.000Z'))
    getCachedTransitSnapshot(new Date('2026-07-01T12:16:00.000Z'))
    vi.setSystemTime(new Date('2026-07-01T12:31:00.000Z'))
    getCachedTransitSnapshot(new Date('2026-07-01T12:31:00.000Z'))
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(3)

    getCachedTransitSnapshot(new Date('2026-07-01T12:03:00.000Z'))
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(4)
  })

  it('Given a stale capturedAt request (offline outbox replay), should not evict the hot now-bucket', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-01T12:03:00.000Z'))

    getCachedTransitSnapshot(new Date('2026-07-01T12:03:00.000Z'))
    getCachedTransitSnapshot(new Date('2026-07-01T06:00:00.000Z'))
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(2)

    getCachedTransitSnapshot(new Date('2026-07-01T12:05:00.000Z'))
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(2)

    getCachedTransitSnapshot(new Date('2026-07-01T06:01:00.000Z'))
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(2)
  })

  it('Given requests for several distinct stale buckets, should keep only the latest stale key (bounded at 3 entries)', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-01T12:03:00.000Z'))

    getCachedTransitSnapshot(new Date('2026-07-01T12:03:00.000Z'))
    getCachedTransitSnapshot(new Date('2026-07-01T06:00:00.000Z'))
    getCachedTransitSnapshot(new Date('2026-07-01T07:00:00.000Z'))
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(3)

    getCachedTransitSnapshot(new Date('2026-07-01T06:00:00.000Z'))
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(4)

    getCachedTransitSnapshot(new Date('2026-07-01T12:03:00.000Z'))
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(4)
  })

  it('Given the next-day memo, should cache independently from the current-day memo', () => {
    getCachedTransitSnapshot(new Date('2026-07-01T12:03:00.000Z'))
    getCachedNextDaySnapshot(new Date('2026-07-02T12:03:00.000Z'))
    getCachedNextDaySnapshot(new Date('2026-07-02T12:10:00.000Z'))

    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(2)
  })

  it('Given the underlying computation returns null, should cache the null', () => {
    getTransitSnapshotSpy.mockReturnValue(null)

    expect(getCachedTransitSnapshot(new Date('2026-07-01T12:03:00.000Z'))).toBeNull()
    expect(getCachedTransitSnapshot(new Date('2026-07-01T12:04:00.000Z'))).toBeNull()
    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(1)
  })
})

describe('[sky-cache] mean node memo', () => {
  beforeEach(() => {
    resetSkyCache()
    getMeanNodeSpy.mockReset().mockReturnValue(123.45)
  })

  it('Given two reads inside one 15-minute bucket, should compute once', () => {
    expect(getCachedMeanNode(new Date('2026-07-01T09:00:30.000Z'))).toBe(123.45)
    expect(getCachedMeanNode(new Date('2026-07-01T09:14:00.000Z'))).toBe(123.45)

    expect(getMeanNodeSpy).toHaveBeenCalledTimes(1)
    expect(getMeanNodeSpy).toHaveBeenCalledWith(new Date('2026-07-01T09:00:30.000Z'))
  })
})

describe('[sky-cache] mercury cycle memo', () => {
  beforeEach(() => {
    resetSkyCache()
    detectMercuryCycleSpy.mockReset().mockImplementation(() => ({
      phase: 'mid-rx',
      cycleAnchor: new Date('2026-06-29T18:00:00.000Z'),
    }))
  })

  it('Given two reads inside one UTC day, should compute once', () => {
    getCachedMercuryCycle(new Date('2026-07-01T00:10:00.000Z'))
    getCachedMercuryCycle(new Date('2026-07-01T23:50:00.000Z'))

    expect(detectMercuryCycleSpy).toHaveBeenCalledTimes(1)
    expect(detectMercuryCycleSpy).toHaveBeenCalledWith(
      new Date('2026-07-01T00:10:00.000Z'),
    )
  })

  it('Given a read on the next UTC day, should recompute', () => {
    getCachedMercuryCycle(new Date('2026-07-01T23:50:00.000Z'))
    getCachedMercuryCycle(new Date('2026-07-02T00:10:00.000Z'))

    expect(detectMercuryCycleSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a consumer mutates the returned cycleAnchor, should hand out a defensive copy per read', () => {
    const first = getCachedMercuryCycle(new Date('2026-07-01T10:00:00.000Z'))
    first?.cycleAnchor?.setFullYear(1999)

    const second = getCachedMercuryCycle(new Date('2026-07-01T10:05:00.000Z'))

    expect(detectMercuryCycleSpy).toHaveBeenCalledTimes(1)
    expect(second?.cycleAnchor?.toISOString()).toBe('2026-06-29T18:00:00.000Z')
    expect(second?.cycleAnchor).not.toBe(first?.cycleAnchor)
  })
})

describe('[sky-cache] lunation instant memo', () => {
  beforeEach(() => {
    resetSkyCache()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-01T08:02:00.000Z'))
    findLunationInstantSpy
      .mockReset()
      .mockImplementation((_date: Date, event: string) =>
        event === 'new-moon'
          ? '2026-07-14T05:12:00.000Z'
          : '2026-06-29T20:40:00.000Z',
      )
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given repeated reads for one (bucket, event) pair, should compute once per event', () => {
    const anchor = new Date('2026-07-01T08:02:00.000Z')

    expect(getCachedLunationInstant(anchor, 'new-moon')).toBe('2026-07-14T05:12:00.000Z')
    expect(getCachedLunationInstant(anchor, 'full-moon')).toBe('2026-06-29T20:40:00.000Z')
    expect(getCachedLunationInstant(new Date('2026-07-01T08:14:00.000Z'), 'new-moon')).toBe(
      '2026-07-14T05:12:00.000Z',
    )
    expect(getCachedLunationInstant(new Date('2026-07-01T08:14:00.000Z'), 'full-moon')).toBe(
      '2026-06-29T20:40:00.000Z',
    )

    expect(findLunationInstantSpy).toHaveBeenCalledTimes(2)
    expect(findLunationInstantSpy).toHaveBeenCalledWith(anchor, 'new-moon')
    expect(findLunationInstantSpy).toHaveBeenCalledWith(anchor, 'full-moon')
  })

  it('Given a read in a new bucket, should recompute that event only', () => {
    getCachedLunationInstant(new Date('2026-07-01T08:02:00.000Z'), 'new-moon')
    getCachedLunationInstant(new Date('2026-07-01T08:16:00.000Z'), 'new-moon')

    expect(findLunationInstantSpy).toHaveBeenCalledTimes(2)
  })
})

describe('[sky-cache] nearest syzygy memo', () => {
  beforeEach(() => {
    resetSkyCache()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-08-14T08:02:00.000Z'))
    findNearestSyzygySpy
      .mockReset()
      .mockImplementation((_date: Date, event: string) =>
        event === 'new-moon'
          ? '2026-08-12T17:37:58.000Z'
          : '2026-08-28T04:20:09.000Z',
      )
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given repeated reads for one (bucket, event) pair, should compute once per event', () => {
    const anchor = new Date('2026-08-14T08:02:00.000Z')

    expect(getCachedNearestSyzygy(anchor, 'new-moon')).toBe('2026-08-12T17:37:58.000Z')
    expect(getCachedNearestSyzygy(anchor, 'full-moon')).toBe('2026-08-28T04:20:09.000Z')
    expect(getCachedNearestSyzygy(new Date('2026-08-14T08:14:00.000Z'), 'new-moon')).toBe(
      '2026-08-12T17:37:58.000Z',
    )

    expect(findNearestSyzygySpy).toHaveBeenCalledTimes(2)
    expect(findNearestSyzygySpy).toHaveBeenCalledWith(anchor, 'new-moon')
    expect(findNearestSyzygySpy).toHaveBeenCalledWith(anchor, 'full-moon')
  })

  it('Given a read in a new bucket, should recompute that event only', () => {
    getCachedNearestSyzygy(new Date('2026-08-14T08:02:00.000Z'), 'new-moon')
    getCachedNearestSyzygy(new Date('2026-08-14T08:16:00.000Z'), 'new-moon')

    expect(findNearestSyzygySpy).toHaveBeenCalledTimes(2)
  })

  it('Given resetSkyCache, should clear the nearest-syzygy memo independently of the lunation-instant memo', () => {
    getCachedNearestSyzygy(new Date('2026-08-14T08:02:00.000Z'), 'new-moon')
    resetSkyCache()
    getCachedNearestSyzygy(new Date('2026-08-14T08:02:00.000Z'), 'new-moon')

    expect(findNearestSyzygySpy).toHaveBeenCalledTimes(2)
  })
})
