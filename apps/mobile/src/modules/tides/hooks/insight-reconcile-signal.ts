type Listener = (entryId: string) => void

const listeners = new Set<Listener>()

export const signalInsightReconcile = (entryId: string): void => {
  for (const listener of listeners) listener(entryId)
}

export const subscribeInsightReconcile = (listener: Listener): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
