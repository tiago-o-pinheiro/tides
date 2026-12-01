import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  available: vi.fn<() => Promise<boolean>>(async () => true),
  request: vi.fn<() => Promise<boolean>>(async () => true),
  write: vi.fn<(enabled: boolean) => Promise<boolean>>(async (enabled) => enabled),
}))

vi.mock('./apple-health-availability', () => ({ isAppleHealthAvailable: mocks.available }))
vi.mock('./healthkit-adapter', () => ({ requestStateOfMindWrite: mocks.request }))
vi.mock('./apple-health-pref', () => ({ writeAppleHealthEnabled: mocks.write }))

import { setAppleHealthEnabled } from './set-apple-health-enabled'

describe('[setAppleHealthEnabled]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.available.mockResolvedValue(true)
    mocks.request.mockResolvedValue(true)
  })

  it('Given the OS grants write access, should persist true', async () => {
    expect(await setAppleHealthEnabled(true)).toEqual({ enabled: true, failed: false })
    expect(mocks.write).toHaveBeenCalledWith(true)
  })

  it('Given the OS denies write access, should persist false and report false', async () => {
    mocks.request.mockResolvedValue(false)

    expect(await setAppleHealthEnabled(true)).toEqual({ enabled: false, failed: false })
    expect(mocks.write).toHaveBeenCalledWith(false)
    expect(mocks.write).not.toHaveBeenCalledWith(true)
  })

  it('Given the authorization request throws, should persist false', async () => {
    mocks.request.mockRejectedValue(new Error('denied'))

    expect(await setAppleHealthEnabled(true)).toEqual({ enabled: false, failed: true })
    expect(mocks.write).not.toHaveBeenCalledWith(true)
  })

  it('Given Health is unavailable, should never ask the OS and persist false', async () => {
    mocks.available.mockResolvedValue(false)

    expect(await setAppleHealthEnabled(true)).toEqual({ enabled: false, failed: true })
    expect(mocks.request).not.toHaveBeenCalled()
  })

  it('Given switching off, should persist false without asking the OS', async () => {
    expect(await setAppleHealthEnabled(false)).toEqual({ enabled: false, failed: false })
    expect(mocks.request).not.toHaveBeenCalled()
  })
})
