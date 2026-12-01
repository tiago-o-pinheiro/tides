import { type Models } from '@tides/models'

export const isCapturedToday = (entry: Models.MoodEntry | null): boolean => {
  if (!entry) return false
  const captured = new Date(entry.capturedAt)
  if (Number.isNaN(captured.getTime())) return false
  const now = new Date()
  return (
    captured.getFullYear() === now.getFullYear() &&
    captured.getMonth() === now.getMonth() &&
    captured.getDate() === now.getDate()
  )
}
