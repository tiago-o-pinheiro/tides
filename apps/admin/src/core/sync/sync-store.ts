export type SyncStatus = 'loading' | 'ready' | 'error'

export interface SyncEntry {
  key: string
  label: string
  syncedAt: string | null
  status: SyncStatus
  unreachable: boolean
  refetch: () => Promise<void>
}

type Listener = () => void

const entries = new Map<string, SyncEntry>()
const listeners = new Set<Listener>()
let snapshot: readonly SyncEntry[] = []

const publish = (): void => {
  snapshot = [...entries.values()]
  listeners.forEach((listener) => listener())
}

export const syncStore = {
  entries: (): readonly SyncEntry[] => snapshot,
  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  report: (id: string, entry: SyncEntry): void => {
    entries.set(id, entry)
    publish()
  },
  remove: (id: string): void => {
    if (entries.delete(id)) publish()
  },
  refetchAll: async (): Promise<void> => {
    const oneRefetchPerKey = new Map([...entries.values()].map((entry) => [entry.key, entry.refetch]))
    await Promise.allSettled([...oneRefetchPerKey.values()].map((refetch) => refetch()))
  },
}
