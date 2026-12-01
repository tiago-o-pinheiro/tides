type Listener = () => void

const listeners = new Set<Listener>()

export const signalWeeklyReflectionMayBeDue = (): void => {
  for (const listener of listeners) listener()
}

export const subscribeWeeklyReflectionMayBeDue = (listener: Listener): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
