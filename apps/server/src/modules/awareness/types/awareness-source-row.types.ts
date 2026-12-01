export interface AwarenessSourceMemoryFact {
  readonly themes: unknown
}

export interface AwarenessSourceRow {
  readonly id: string
  readonly capturedAt: Date
  readonly localDayKey: string | null
  readonly moodSlot: number | null
  readonly descriptor: string
  readonly safetyFlag: boolean
  readonly memoryFact: AwarenessSourceMemoryFact | null
}
