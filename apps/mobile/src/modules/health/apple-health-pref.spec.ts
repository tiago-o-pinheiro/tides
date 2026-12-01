import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  deleteItemAsync: vi.fn<(key: string) => Promise<void>>(),
  getItemAsync: vi.fn<(key: string) => Promise<string | null>>(),
  setItemAsync: vi.fn<(key: string, value: string) => Promise<void>>(),
}))

vi.mock('expo-secure-store', () => mocks)

import {
  clearAppleHealthEnabled,
  readAppleHealthEnabled,
  writeAppleHealthEnabled,
} from './apple-health-pref'

describe('[apple-health-pref]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getItemAsync.mockResolvedValue(null)
    mocks.setItemAsync.mockResolvedValue(undefined)
    mocks.deleteItemAsync.mockResolvedValue(undefined)
  })

  it('Given nothing stored, should default to false', async () => {
    expect(await readAppleHealthEnabled()).toBe(false)
  })

  it('Given a corrupt stored value, should read false', async () => {
    mocks.getItemAsync.mockResolvedValue('{"on":')

    expect(await readAppleHealthEnabled()).toBe(false)
  })

  it('Given a read failure, should read false', async () => {
    mocks.getItemAsync.mockRejectedValue(new Error('keychain'))

    expect(await readAppleHealthEnabled()).toBe(false)
  })

  it('Given a stored true, should read true', async () => {
    mocks.getItemAsync.mockResolvedValue('true')

    expect(await readAppleHealthEnabled()).toBe(true)
  })

  it('Given a write failure while enabling, should not claim true', async () => {
    mocks.setItemAsync.mockRejectedValue(new Error('keychain'))

    expect(await writeAppleHealthEnabled(true)).toBe(false)
  })

  it('Given a withdrawal the keychain refuses, should still read false for the session', async () => {
    mocks.getItemAsync.mockResolvedValue('true')
    mocks.setItemAsync.mockRejectedValue(new Error('keychain'))

    expect(await writeAppleHealthEnabled(false)).toBe(false)
    expect(await readAppleHealthEnabled()).toBe(false)
    await clearAppleHealthEnabled()
  })

  it('Given the opt-in is cleared, should delete the stored key', async () => {
    await clearAppleHealthEnabled()

    expect(mocks.deleteItemAsync).toHaveBeenCalledWith('tides.appleHealth.enabled')
  })
})
