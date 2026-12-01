export type QueryKey = readonly string[]

export interface QueryState<T> {
  data: T | undefined
  error: unknown
  status: 'idle' | 'loading' | 'success' | 'error'
}

type Listener = () => void

interface QueryEntry {
  state: QueryState<unknown>
  listeners: Set<Listener>
  inflight: number
}

const stableKey = (key: QueryKey): string => key.join(' ')

const matchesPrefix = (key: QueryKey, prefix: QueryKey): boolean => {
  if (prefix.length > key.length) return false
  for (let i = 0; i < prefix.length; i += 1) {
    if (key[i] !== prefix[i]) return false
  }
  return true
}

const entries = new Map<string, QueryEntry>()
const keysByStable = new Map<string, QueryKey>()

const ensureEntry = (key: QueryKey): QueryEntry => {
  const stable = stableKey(key)
  let entry = entries.get(stable)
  if (!entry) {
    entry = {
      state: { data: undefined, error: undefined, status: 'idle' },
      listeners: new Set(),
      inflight: 0,
    }
    entries.set(stable, entry)
    keysByStable.set(stable, key)
  }
  return entry
}

const notify = (entry: QueryEntry): void => {
  for (const listener of entry.listeners) listener()
}

export const queryStore = {
  getState: <T>(key: QueryKey): QueryState<T> => {
    return ensureEntry(key).state as QueryState<T>
  },

  subscribe: (key: QueryKey, listener: Listener): (() => void) => {
    const entry = ensureEntry(key)
    entry.listeners.add(listener)
    return () => {
      entry.listeners.delete(listener)
    }
  },

  fetch: async <T>(key: QueryKey, queryFn: () => Promise<T>): Promise<QueryState<T>> => {
    const entry = ensureEntry(key)
    const ticket = entry.inflight + 1
    entry.inflight = ticket
    entry.state = { ...entry.state, status: 'loading', error: undefined }
    notify(entry)

    try {
      const data = await queryFn()
      if (entry.inflight !== ticket) {
        return entry.state as QueryState<T>
      }
      entry.state = { data, error: undefined, status: 'success' }
      notify(entry)
      return entry.state as QueryState<T>
    } catch (error) {
      if (entry.inflight !== ticket) {
        return entry.state as QueryState<T>
      }
      entry.state = { ...entry.state, error, status: 'error' }
      notify(entry)
      return entry.state as QueryState<T>
    }
  },

  invalidate: (prefix: QueryKey): void => {
    for (const [stable, entry] of entries) {
      const key = keysByStable.get(stable)
      if (!key) continue
      if (matchesPrefix(key, prefix)) {
        entry.state = { data: undefined, error: undefined, status: 'idle' }
        notify(entry)
      }
    }
  },

  setData: <T>(key: QueryKey, data: T): void => {
    const entry = ensureEntry(key)
    entry.inflight += 1
    entry.state = { data, error: undefined, status: 'success' }
    notify(entry)
  },

  /**
   * A cache-seed write, never a mutation write. It must never touch
   * `inflight`: bumping it here orphans the ticket of a fetch that is
   * already in flight for this key, so the fetch's real, later-arriving
   * answer gets silently discarded — a boot seeded from disk permanently
   * wins over the network response it raced. While a fetch is loading, only
   * the preview data is patched in so the eventual resolution still lands.
   */
  seed: <T>(key: QueryKey, data: T): void => {
    const entry = ensureEntry(key)
    entry.state =
      entry.state.status === 'loading'
        ? { ...entry.state, data }
        : { data, error: undefined, status: 'success' }
    notify(entry)
  },

  clearAll: (): void => {
    entries.clear()
    keysByStable.clear()
  },
}

export const invalidateQueries = (prefix: QueryKey): void => queryStore.invalidate(prefix)

export const setQueryData = <T>(key: QueryKey, data: T): void =>
  queryStore.setData(key, data)

export const seedQueryData = <T>(key: QueryKey, data: T): void =>
  queryStore.seed(key, data)

export const getQueryData = <T>(key: QueryKey): T | undefined =>
  queryStore.getState<T>(key).data

export const clearQueryStore = (): void => queryStore.clearAll()
