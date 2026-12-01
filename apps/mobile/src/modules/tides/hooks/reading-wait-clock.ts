const startedAtByEntryId = new Map<string, number>()

export const markReadingRequested = (entryId: string, nowMs: number = Date.now()): void => {
  startedAtByEntryId.set(entryId, nowMs)
}

export const readingRequestedAt = (entryId: string): number | undefined => startedAtByEntryId.get(entryId)

export const clearReadingWaitClock = (): void => {
  startedAtByEntryId.clear()
}
