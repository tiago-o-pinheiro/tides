import AsyncStorage from '@react-native-async-storage/async-storage'
import { getQueryData, seedQueryData, type QueryKey } from '@tides/react-kit'
import { stringifyForStorage } from './stringify-for-storage'
import { isEncryptedBlob, readEncryptedItem, writeEncryptedItem } from './encrypted-storage'

type Blob<T> = {
  version: number
  data: T
}

type PersistedCacheOptions<T> = {
  storageKey: string | (() => string | null)
  version: number
  validate?: (data: unknown) => data is T
  clearKeys?: () => readonly string[]
}

export type PersistedCache<T> = {
  hydrate: () => Promise<void>
  read: () => T | null
  write: (value: T) => void
  writeSettled: (value: T) => Promise<boolean>
  writeDurable: (value: T) => Promise<boolean>
  clear: () => void
  seedQuery: (queryKey: QueryKey) => void
  isHydrated: () => boolean
  whenHydrated: () => Promise<void>
}

export const createPersistedCache = <T>(
  options: PersistedCacheOptions<T>,
): PersistedCache<T> => {
  const { storageKey, version, validate } = options
  const resolveKey = (): string | null =>
    typeof storageKey === 'function' ? storageKey() : storageKey

  let mirror: T | null = null
  let generation = 0
  let writeSeq = 0
  let hydrated = false
  let hydrationGeneration = 0
  let resolveHydration: (() => void) | null = null
  let hydrationPromise = new Promise<void>((resolve) => {
    resolveHydration = resolve
  })
  const beginHydrationGeneration = (): number => {
    hydrationGeneration += 1
    // A still-pending promise is reused so callers who captured whenHydrated()
    // before this generation started (or mid-flight) resolve on the next markHydrated.
    if (hydrated) {
      hydrationPromise = new Promise<void>((resolve) => {
        resolveHydration = resolve
      })
    }
    hydrated = false
    return hydrationGeneration
  }
  const markHydrated = (gen: number): void => {
    if (gen !== hydrationGeneration || hydrated) return
    hydrated = true
    resolveHydration?.()
  }

  const parse = (raw: string | null): T | null => {
    if (raw === null) return null
    try {
      const parsed = JSON.parse(raw) as unknown
      if (!parsed || typeof parsed !== 'object') return null
      const candidate = parsed as { version?: unknown; data?: unknown }
      if (candidate.version !== version) return null
      if (validate && !validate(candidate.data)) return null
      return candidate.data as T
    } catch {
      return null
    }
  }

  const hydrate = async (): Promise<void> => {
    const hydrationGen = beginHydrationGeneration()
    const key = resolveKey()
    if (key === null) {
      mirror = null
      markHydrated(hydrationGen)
      return
    }
    const writeToken = writeSeq
    try {
      const storedRaw = await AsyncStorage.getItem(key)
      const raw = await readEncryptedItem({ getItem: async () => storedRaw }, key)
      if (writeSeq === writeToken) {
        mirror = parse(raw)
        if (raw !== null && mirror !== null && storedRaw !== null && !isEncryptedBlob(storedRaw)) {
          void writeEncryptedItem(AsyncStorage, key, raw).catch(() => {})
        }
      }
    } catch {
      if (writeSeq === writeToken) mirror = null
    } finally {
      markHydrated(hydrationGen)
    }
  }

  const read = (): T | null => mirror

  const writeSettled = (value: T): Promise<boolean> => {
    const key = resolveKey()
    if (key === null) return Promise.resolve(false)
    writeSeq += 1
    mirror = value
    const gen = generation
    const blob: Blob<T> = { version, data: value }
    return (async () => {
      if (gen !== generation) return false
      try {
        await writeEncryptedItem(AsyncStorage, key, stringifyForStorage(blob))
        return gen === generation
      } catch {
        return false
      }
    })()
  }

  const writeDurable = async (value: T): Promise<boolean> => {
    const key = resolveKey()
    if (key === null) return false
    writeSeq += 1
    const gen = generation
    const blob: Blob<T> = { version, data: value }
    try {
      await writeEncryptedItem(AsyncStorage, key, stringifyForStorage(blob))
    } catch {
      return false
    }
    if (gen !== generation) return false
    mirror = value
    return true
  }

  const write = (value: T): void => {
    void writeSettled(value)
  }

  const clear = (): void => {
    generation += 1
    writeSeq += 1
    mirror = null
    const key = resolveKey()
    if (key !== null) void AsyncStorage.removeItem(key).catch(() => {})
    for (const legacyKey of options.clearKeys?.() ?? []) {
      if (legacyKey === key) continue
      void AsyncStorage.removeItem(legacyKey).catch(() => {})
    }
  }

  const seedQuery = (queryKey: QueryKey): void => {
    if (mirror === null) return
    if (getQueryData(queryKey) !== undefined) return
    seedQueryData(queryKey, mirror)
  }

  const isHydrated = (): boolean => hydrated
  const whenHydrated = (): Promise<void> => hydrationPromise

  return { hydrate, read, write, writeSettled, writeDurable, clear, seedQuery, isHydrated, whenHydrated }
}

// Keep the retired `ca` key in cleanup only so existing on-device payloads are
// removed when a user signs out or changes locale. New caches are never keyed ca.
export const CACHEABLE_LOCALES = ['en', 'es', 'pt-br', 'ca'] as const

let activePersistedLocale: string = 'en'
let activePersistedUserId: string | null = null

export const setPersistedCacheLocale = (locale: string): void => {
  activePersistedLocale = locale
}

export const getPersistedCacheLocale = (): string => activePersistedLocale

export const setPersistedCacheUserId = (userId: string | null): void => {
  activePersistedUserId = userId
}

export const getPersistedCacheUserId = (): string | null => activePersistedUserId

export const userKey = (base: string) => (): string | null =>
  activePersistedUserId === null ? null : `${base}.${activePersistedUserId}`

export const userLocaleKey = (base: string) => (): string | null =>
  activePersistedUserId === null
    ? null
    : `${base}.${activePersistedUserId}.${activePersistedLocale}`

export const userLocaleClearKeys = (base: string) => (): readonly string[] =>
  activePersistedUserId === null
    ? []
    : CACHEABLE_LOCALES.map(
        (locale) => `${base}.${activePersistedUserId}.${locale}`,
      )
