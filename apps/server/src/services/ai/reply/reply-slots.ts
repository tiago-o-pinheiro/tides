export const REPLY_SLOTS_MAX = 20

let inFlight = 0

export const tryAcquireReplySlot = (): (() => void) | null => {
  if (inFlight >= REPLY_SLOTS_MAX) return null
  inFlight += 1
  let released = false
  return () => {
    if (released) return
    released = true
    inFlight -= 1
  }
}

export const replySlotsInFlight = (): number => inFlight
