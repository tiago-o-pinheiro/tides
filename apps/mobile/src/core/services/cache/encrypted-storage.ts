import { gcm } from '@noble/ciphers/aes.js'
import { bytesToHex, hexToBytes } from '@noble/ciphers/utils.js'
import * as Crypto from 'expo-crypto'
import * as SecureStore from 'expo-secure-store'

const ENCRYPTION_KEY_STORAGE_KEY = 'tides.cache.encryptionKey'
const ENCRYPTED_PREFIX = 'tides.enc.v1:'
const NONCE_BYTE_LENGTH = 12
const KEY_BYTE_LENGTH = 32

let availabilityChecked = false
let secureStoreAvailable = true
const memoryFallback = new Map<string, string>()

const checkAvailability = async (): Promise<boolean> => {
  if (availabilityChecked) return secureStoreAvailable
  try {
    secureStoreAvailable = await SecureStore.isAvailableAsync()
  } catch {
    secureStoreAvailable = false
  }
  availabilityChecked = true
  if (!secureStoreAvailable && __DEV__) {
    console.warn(
      '[tides] SecureStore unavailable on this platform — using an in-memory cache encryption key. It will not survive app restarts.',
    )
  }
  return secureStoreAvailable
}

const readSecureItem = async (key: string): Promise<string | null> => {
  const available = await checkAvailability()
  if (!available) return memoryFallback.get(key) ?? null
  try {
    return await SecureStore.getItemAsync(key)
  } catch (error) {
    if (__DEV__) console.warn('[tides] SecureStore.getItem failed', error)
    return memoryFallback.get(key) ?? null
  }
}

const writeSecureItem = async (key: string, value: string): Promise<void> => {
  const available = await checkAvailability()
  if (!available) {
    memoryFallback.set(key, value)
    return
  }
  try {
    await SecureStore.setItemAsync(key, value)
  } catch (error) {
    if (__DEV__) console.warn('[tides] SecureStore.setItem failed', error)
    memoryFallback.set(key, value)
  }
}

const utf8ToBytes = (text: string): Uint8Array => {
  const percentEncoded = encodeURIComponent(text)
  const bytes: number[] = []
  let index = 0
  while (index < percentEncoded.length) {
    const char = percentEncoded.charAt(index)
    if (char === '%') {
      bytes.push(parseInt(percentEncoded.slice(index + 1, index + 3), 16))
      index += 3
    } else {
      bytes.push(char.charCodeAt(0))
      index += 1
    }
  }
  return Uint8Array.from(bytes)
}

const bytesToUtf8 = (bytes: Uint8Array): string => {
  let percentEncoded = ''
  for (const byte of bytes) {
    percentEncoded +=
      byte < 0x80 && byte !== 0x25
        ? String.fromCharCode(byte)
        : `%${byte.toString(16).padStart(2, '0')}`
  }
  return decodeURIComponent(percentEncoded)
}

let cachedKey: Uint8Array | null = null
let keyPromise: Promise<Uint8Array> | null = null

const getOrCreateKey = (): Promise<Uint8Array> => {
  if (cachedKey) return Promise.resolve(cachedKey)
  if (keyPromise) return keyPromise
  keyPromise = (async () => {
    const existing = await readSecureItem(ENCRYPTION_KEY_STORAGE_KEY)
    if (existing) {
      cachedKey = hexToBytes(existing)
      return cachedKey
    }
    const generated = await Crypto.getRandomBytesAsync(KEY_BYTE_LENGTH)
    await writeSecureItem(ENCRYPTION_KEY_STORAGE_KEY, bytesToHex(generated))
    cachedKey = generated
    return cachedKey
  })()
  return keyPromise
}

export const isEncryptedBlob = (raw: string): boolean => raw.startsWith(ENCRYPTED_PREFIX)

export const encrypt = async (plaintext: string): Promise<string> => {
  const key = await getOrCreateKey()
  const nonce = await Crypto.getRandomBytesAsync(NONCE_BYTE_LENGTH)
  const ciphertext = gcm(key, nonce).encrypt(utf8ToBytes(plaintext))
  const combined = new Uint8Array(nonce.length + ciphertext.length)
  combined.set(nonce, 0)
  combined.set(ciphertext, nonce.length)
  return `${ENCRYPTED_PREFIX}${bytesToHex(combined)}`
}

export const tryDecrypt = async (raw: string): Promise<string | null> => {
  if (!isEncryptedBlob(raw)) return null
  try {
    const key = await getOrCreateKey()
    const combined = hexToBytes(raw.slice(ENCRYPTED_PREFIX.length))
    const nonce = combined.slice(0, NONCE_BYTE_LENGTH)
    const ciphertext = combined.slice(NONCE_BYTE_LENGTH)
    const plaintextBytes = gcm(key, nonce).decrypt(ciphertext)
    return bytesToUtf8(plaintextBytes)
  } catch (error) {
    if (__DEV__) console.warn('[tides] cache decrypt failed — treating as corrupt', error)
    return null
  }
}

type ReadableStorage = { getItem: (key: string) => Promise<string | null> }
type WritableStorage = { setItem: (key: string, value: string) => Promise<void> }

export const readEncryptedItem = async (
  storage: ReadableStorage,
  key: string,
): Promise<string | null> => {
  const raw = await storage.getItem(key)
  if (raw === null) return null
  const decrypted = await tryDecrypt(raw)
  if (decrypted !== null) return decrypted
  return isEncryptedBlob(raw) ? null : raw
}

export const writeEncryptedItem = async (
  storage: WritableStorage,
  key: string,
  plaintextJson: string,
): Promise<void> => {
  await storage.setItem(key, await encrypt(plaintextJson))
}
