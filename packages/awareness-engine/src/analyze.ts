import { detectShift } from './detectors/detect-shift'
import type { AnalyzeInput, AnalyzeResult, ShiftObservation } from './types'

export const analyze = (input: AnalyzeInput): AnalyzeResult => {
  if (!Number.isFinite(Date.parse(input.asOf))) return { observations: [] }
  const found: ShiftObservation[] = []
  for (const signal of input.signals) {
    const observation = detectShift(
      input.windows === undefined
        ? { events: input.events, signal, asOf: input.asOf }
        : { events: input.events, signal, asOf: input.asOf, windows: input.windows },
    )
    if (observation !== null) found.push(observation)
  }
  const observations = [...found].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return { observations }
}
