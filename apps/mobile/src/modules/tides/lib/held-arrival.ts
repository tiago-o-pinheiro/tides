let heldReachedBySave = false

export const markHeldReachedBySave = (): void => {
  heldReachedBySave = true
}

export const consumeHeldReachedBySave = (): boolean => {
  const reachedBySave = heldReachedBySave
  heldReachedBySave = false
  return reachedBySave
}
