export const TRANSCRIPTION_IDEMPOTENCY_WINDOW_MS = 10 * 60 * 1000
const MAX_ENTRIES = 500

type Slot = { result: Promise<string>; timer: NodeJS.Timeout }

export class TranscriptionIdempotencyCache {
  private readonly slots = new Map<string, Slot>()

  findOrRun = (scope: string, key: string, run: () => Promise<string>): Promise<string> => {
    const slotKey = `${scope}:${key}`
    const existing = this.slots.get(slotKey)
    if (existing !== undefined) return existing.result

    const result = run()
    const timer = setTimeout(() => this.evict(slotKey, result), TRANSCRIPTION_IDEMPOTENCY_WINDOW_MS)
    timer.unref()
    this.slots.set(slotKey, { result, timer })
    result.catch(() => this.evict(slotKey, result))
    this.enforceCapacity()
    return result
  }

  clear = (): void => {
    for (const slot of this.slots.values()) clearTimeout(slot.timer)
    this.slots.clear()
  }

  size = (): number => this.slots.size

  private evict = (slotKey: string, result: Promise<string>): void => {
    const slot = this.slots.get(slotKey)
    if (slot === undefined || slot.result !== result) return
    clearTimeout(slot.timer)
    this.slots.delete(slotKey)
  }

  private enforceCapacity = (): void => {
    while (this.slots.size > MAX_ENTRIES) {
      const oldest = this.slots.entries().next().value
      if (oldest === undefined) return
      clearTimeout(oldest[1].timer)
      this.slots.delete(oldest[0])
    }
  }
}

export const transcriptionIdempotencyCache = new TranscriptionIdempotencyCache()
