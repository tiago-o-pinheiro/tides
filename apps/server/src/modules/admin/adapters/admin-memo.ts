export const ADMIN_MEMO_TTL_MS = 60_000

type MemoEntry<T> = { expiresAt: number; value: Promise<T> }

export type AdminMemo<T> = {
  get: (key: string, compute: () => Promise<T>) => Promise<T>
  clear: () => void
}

export const createAdminMemo = <T>(
  ttlMs: number = ADMIN_MEMO_TTL_MS,
  clock: () => number = Date.now,
): AdminMemo<T> => {
  const entries = new Map<string, MemoEntry<T>>()

  const get = (key: string, compute: () => Promise<T>): Promise<T> => {
    const now = clock()
    const cached = entries.get(key)
    if (cached !== undefined && cached.expiresAt > now) return cached.value
    const value = compute()
    entries.set(key, { expiresAt: now + ttlMs, value })
    value.catch(() => {
      if (entries.get(key)?.value === value) entries.delete(key)
    })
    return value
  }

  return { get, clear: () => entries.clear() }
}
