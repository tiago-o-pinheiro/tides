import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CAPABILITY_HEADERS } from '@tides/models'

const upsert = vi.hoisted(() => vi.fn())

vi.mock('../../modules/auth/repositories/client-sighting.repository', () => ({
  ClientSightingRepository: class {
    upsert = upsert
  },
}))

const { readClientSighting, recordClientSighting } = await import('./client-sighting')

const headersFor = (platform?: string, appVersion?: string): Record<string, string> => ({
  [CAPABILITY_HEADERS.features.toLowerCase()]: 'dreams,essays',
  ...(platform === undefined ? {} : { [CAPABILITY_HEADERS.platform.toLowerCase()]: platform }),
  ...(appVersion === undefined
    ? {}
    : { [CAPABILITY_HEADERS.appVersion.toLowerCase()]: appVersion }),
})

describe('[readClientSighting]', () => {
  it.each([
    ['ios', '1.1.0'],
    ['android', '1.0.12'],
    ['ios', '9999.9999.9999'],
  ])('Given platform %s and version %s, should read the sighting', (platform, appVersion) => {
    expect(readClientSighting(headersFor(platform, appVersion))).toEqual({ platform, appVersion })
  })

  it.each([
    ['web', '1.1.0'],
    ['IOS', '1.1.0'],
    ['ios', '1.1'],
    ['ios', '1.1.0-beta'],
    ['ios', 'v1.1.0'],
    ['ios', '10000.0.0'],
    ['ios', '1.1.0.4'],
  ])('Given platform %s and version %s, should skip it', (platform, appVersion) => {
    expect(readClientSighting(headersFor(platform, appVersion))).toBeNull()
  })

  it('Given no platform or no version header, should skip it', () => {
    expect(readClientSighting(headersFor(undefined, '1.1.0'))).toBeNull()
    expect(readClientSighting(headersFor('ios', undefined))).toBeNull()
  })

  it('Given a build that sends no capability headers at all, should skip it', () => {
    expect(readClientSighting({})).toBeNull()
  })
})

describe('[recordClientSighting]', () => {
  beforeEach(() => {
    upsert.mockReset().mockResolvedValue({})
  })

  it('Given a valid sighting, should upsert the (user, platform, version) row and refresh lastSeenAt', () => {
    recordClientSighting('user-1', headersFor('android', '1.0.12'))

    expect(upsert).toHaveBeenCalledTimes(1)
    const [args] = upsert.mock.calls[0] as [Record<string, unknown>]
    expect(args.where).toEqual({
      userId_platform_appVersion: { userId: 'user-1', platform: 'android', appVersion: '1.0.12' },
    })
    expect(args.create).toEqual({ userId: 'user-1', platform: 'android', appVersion: '1.0.12' })
    expect(Object.keys(args.update as object)).toEqual(['lastSeenAt'])
  })

  it('Given an invalid sighting, should write nothing', () => {
    recordClientSighting('user-1', headersFor('ios', 'latest'))

    expect(upsert).not.toHaveBeenCalled()
  })

  it('Given the upsert rejects, should swallow the failure', async () => {
    upsert.mockRejectedValue(new Error('db down'))

    expect(() => recordClientSighting('user-1', headersFor('ios', '1.1.0'))).not.toThrow()
    await Promise.resolve()
  })
})
