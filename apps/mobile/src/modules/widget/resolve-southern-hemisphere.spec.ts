import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ readUserCache: vi.fn() }))
vi.mock('../../core/services/auth/user-cache', () => ({ readUserCache: mocks.readUserCache }))

const { isSouthernLatitude, readSouthernHemisphere } = await import('./resolve-southern-hemisphere')

describe('[isSouthernLatitude]', () => {
  it('Given a latitude either side of the equator, should follow its sign and nothing else', () => {
    expect(isSouthernLatitude(-23.55)).toBe(true)
    expect(isSouthernLatitude(41.39)).toBe(false)
    expect(isSouthernLatitude(0)).toBe(false)
  })

  it('Given an absent or unusable latitude, should read as northern rather than guess', () => {
    expect(isSouthernLatitude(null)).toBe(false)
    expect(isSouthernLatitude(undefined)).toBe(false)
    expect(isSouthernLatitude(Number.NaN)).toBe(false)
  })
})

describe('[readSouthernHemisphere]', () => {
  it('Given a São Paulo latitude, should resolve southern', async () => {
    mocks.readUserCache.mockResolvedValueOnce({ id: 'u', locationLat: -23.55 })

    expect(await readSouthernHemisphere()).toBe(true)
  })

  it('Given a Barcelona latitude, should resolve northern', async () => {
    mocks.readUserCache.mockResolvedValueOnce({ id: 'u', locationLat: 41.39 })

    expect(await readSouthernHemisphere()).toBe(false)
  })

  it('Given no cached user at all, should resolve undefined so the field is left off the payload entirely', async () => {
    mocks.readUserCache.mockResolvedValueOnce(null)

    expect(await readSouthernHemisphere()).toBeUndefined()
  })

  it('Given a user with no saved location, should resolve undefined rather than assert northern', async () => {
    mocks.readUserCache.mockResolvedValueOnce({ id: 'u', locationLat: null })

    expect(await readSouthernHemisphere()).toBeUndefined()
  })

  it('Given the secure store throws inside the widget process, should degrade to undefined rather than fail the build', async () => {
    mocks.readUserCache.mockRejectedValueOnce(new Error('SecureStore unavailable'))

    expect(await readSouthernHemisphere()).toBeUndefined()
  })
})
