
export type HazeTone = 'whisper' | 'acknowledged' | 'unmet'

export type HazeMessage = {
  message: string
  tone?: HazeTone
  durationMs?: number
  dedupeKey?: string
  throttleMs?: number
}

export type HazeApi = {
  show: (msg: HazeMessage) => void
  dismissAll: () => void
  dedupeReset: (key: string) => void
}
