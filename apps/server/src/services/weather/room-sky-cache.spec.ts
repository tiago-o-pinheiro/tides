import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readThroughRoomSky, resetRoomSkyCache } from './room-sky-cache'
import { thirtyMinuteBucketKey } from './weather-cache'

describe('[readThroughRoomSky]', () => {
  beforeEach(() => {
    resetRoomSkyCache()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a compute mid-bucket, should hand it the bucket boundary and never the wall clock — a precise timestamp would publish the moment an unnamed user opened Tides', async () => {
    vi.setSystemTime(new Date('2026-08-26T21:17:43.512Z'))
    const compute = vi.fn().mockResolvedValue(null)

    await readThroughRoomSky(compute)

    expect(compute).toHaveBeenCalledWith('2026-08-26T21:00:00.000Z')
  })

  it('Given two different moments inside one bucket, should hand both computes the same key', async () => {
    const keys: string[] = []
    const compute = vi.fn(async (bucketKey: string) => {
      keys.push(bucketKey)
      return null
    })

    vi.setSystemTime(new Date('2026-08-26T21:00:00.000Z'))
    await readThroughRoomSky(compute)
    resetRoomSkyCache()
    vi.setSystemTime(new Date('2026-08-26T21:29:59.999Z'))
    await readThroughRoomSky(compute)

    expect(keys).toEqual(['2026-08-26T21:00:00.000Z', '2026-08-26T21:00:00.000Z'])
  })

  it('Given any moment, should hand the compute a key the bucket helper itself would produce', async () => {
    const now = new Date('2026-08-26T03:41:09.007Z')
    vi.setSystemTime(now)
    const compute = vi.fn().mockResolvedValue(null)

    await readThroughRoomSky(compute)

    expect(compute).toHaveBeenCalledWith(thirtyMinuteBucketKey(now))
  })
})
