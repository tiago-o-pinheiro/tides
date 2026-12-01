import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => {
  const secureStore = new Map<string, string>()
  let randomCallCount = 0
  return {
    secureStore,
    isAvailableAsync: vi.fn(async () => true),
    getItemAsync: vi.fn(async (key: string) => secureStore.get(key) ?? null),
    setItemAsync: vi.fn(async (key: string, value: string) => {
      secureStore.set(key, value)
    }),
    deleteItemAsync: vi.fn(async (key: string) => {
      secureStore.delete(key)
    }),
    getRandomBytesAsync: vi.fn(async (byteCount: number) => {
      randomCallCount += 1
      const seed = randomCallCount
      const bytes = new Uint8Array(byteCount)
      for (let index = 0; index < byteCount; index += 1) {
        bytes[index] = (index + seed) % 256
      }
      return bytes
    }),
  }
})

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  getItemAsync: mocks.getItemAsync,
  setItemAsync: mocks.setItemAsync,
  deleteItemAsync: mocks.deleteItemAsync,
}))

vi.mock('expo-crypto', () => ({
  getRandomBytesAsync: mocks.getRandomBytesAsync,
}))

import {
  encrypt,
  isEncryptedBlob,
  readEncryptedItem,
  tryDecrypt,
  writeEncryptedItem,
} from './encrypted-storage'

describe('[encrypted-storage]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.secureStore.clear()
    mocks.isAvailableAsync.mockResolvedValue(true)
  })

  it('Given a plaintext string, when encrypted and decrypted, should return the original plaintext', async () => {
    const plaintext = JSON.stringify({ reflection: 'a quiet morning by the sea ☕️' })

    const encrypted = await encrypt(plaintext)

    expect(encrypted.startsWith('tides.enc.v1:')).toBe(true)
    expect(await tryDecrypt(encrypted)).toBe(plaintext)
  })

  it('Given a tampered ciphertext, when decrypted, should return null instead of throwing', async () => {
    const encrypted = await encrypt(JSON.stringify({ reflection: 'steady' }))
    const lastChar = encrypted.at(-1)
    const flippedChar = lastChar === '0' ? '1' : '0'
    const tampered = `${encrypted.slice(0, -1)}${flippedChar}`

    await expect(tryDecrypt(tampered)).resolves.toBeNull()
  })

  it('Given a truncated ciphertext, when decrypted, should return null instead of throwing', async () => {
    const encrypted = await encrypt(JSON.stringify({ reflection: 'steady' }))
    const truncated = encrypted.slice(0, -8)

    await expect(tryDecrypt(truncated)).resolves.toBeNull()
  })

  it('Given a legacy untagged plaintext string, when passed to readEncryptedItem, should return it unchanged', async () => {
    const legacyJson = JSON.stringify({ version: 2, data: [] })
    const storage = { getItem: vi.fn(async () => legacyJson) }

    const result = await readEncryptedItem(storage, 'tides.test.key')

    expect(result).toBe(legacyJson)
  })

  it('Given no stored value, when readEncryptedItem is called, should return null', async () => {
    const storage = { getItem: vi.fn(async () => null) }

    expect(await readEncryptedItem(storage, 'tides.test.key')).toBeNull()
  })

  it('Given a corrupted but tagged blob, when readEncryptedItem is called, should return null rather than the raw tagged string', async () => {
    const encrypted = await encrypt(JSON.stringify({ reflection: 'steady' }))
    const corrupted = `${encrypted}ff`
    const storage = { getItem: vi.fn(async () => corrupted) }

    expect(await readEncryptedItem(storage, 'tides.test.key')).toBeNull()
  })

  it('Given two parallel encrypt calls on a first launch with no key yet, should mint the key once and share it between both calls', async () => {
    vi.resetModules()
    const fresh = await import('./encrypted-storage')

    const [first, second] = await Promise.all([
      fresh.encrypt(JSON.stringify({ reflection: 'a' })),
      fresh.encrypt(JSON.stringify({ reflection: 'b' })),
    ])

    expect(mocks.setItemAsync).toHaveBeenCalledTimes(1)
    expect(await fresh.tryDecrypt(first)).toBe(JSON.stringify({ reflection: 'a' }))
    expect(await fresh.tryDecrypt(second)).toBe(JSON.stringify({ reflection: 'b' }))
  })

  it('Given a value written via writeEncryptedItem, when read back via readEncryptedItem, should round-trip', async () => {
    const plaintext = JSON.stringify({ version: 2, data: [{ id: 'a' }] })
    const map = new Map<string, string>()
    const storage = {
      getItem: vi.fn(async (key: string) => map.get(key) ?? null),
      setItem: vi.fn(async (key: string, value: string) => {
        map.set(key, value)
      }),
    }

    await writeEncryptedItem(storage, 'tides.test.key', plaintext)

    expect(isEncryptedBlob(map.get('tides.test.key') ?? '')).toBe(true)
    expect(await readEncryptedItem(storage, 'tides.test.key')).toBe(plaintext)
  })
})
