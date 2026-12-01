export const REFRESH_INTERVAL_MS = 2 * 60 * 1000

const receipts = new WeakMap<object, string>()

export const stampReceipt = <T>(data: T, at: Date = new Date()): T => {
  if (typeof data === 'object' && data !== null) receipts.set(data, at.toISOString())
  return data
}

export const syncTimeOf = (data: unknown): string | null => {
  if (typeof data !== 'object' || data === null) return null
  if ('asOf' in data && typeof data.asOf === 'string') return data.asOf
  return receipts.get(data) ?? null
}

export const oldestSyncTime = (times: ReadonlyArray<string | null>): string | null =>
  times.reduce<string | null>((oldest, time) => {
    if (time === null) return oldest
    if (oldest === null) return time
    return new Date(time).getTime() < new Date(oldest).getTime() ? time : oldest
  }, null)

export const isStale = (syncedAt: string | null, now: Date): boolean =>
  syncedAt !== null && now.getTime() - new Date(syncedAt).getTime() >= REFRESH_INTERVAL_MS
