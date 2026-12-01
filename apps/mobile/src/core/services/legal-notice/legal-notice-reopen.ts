type Listener = () => void

const listeners = new Set<Listener>()

export const requestLegalNoticeReopen = (): void => {
  for (const listener of listeners) listener()
}

export const onLegalNoticeReopenRequested = (listener: Listener): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
