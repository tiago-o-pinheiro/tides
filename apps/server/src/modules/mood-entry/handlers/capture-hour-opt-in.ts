import type { MoodEntry } from '../schemas/mood-entry.schema'

const withoutHour = (entry: MoodEntry): MoodEntry => {
  const { captureLocalHour: _omitted, ...rest } = entry
  return rest
}

export const entryForRequest = (entry: MoodEntry, withCaptureHour: boolean | undefined): MoodEntry =>
  withCaptureHour === true ? entry : withoutHour(entry)

export const entriesForRequest = (
  entries: MoodEntry[],
  withCaptureHour: boolean | undefined,
): MoodEntry[] => (withCaptureHour === true ? entries : entries.map(withoutHour))
