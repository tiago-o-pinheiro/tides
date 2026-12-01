import { invalidateQueries } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { signalInsightReconcile } from './insight-reconcile-signal'
import { markReadingRequested } from './reading-wait-clock'

const isBlank = (text: string): boolean => text.trim().length === 0

export const bringsFirstWords = (before: string, after: string): boolean => isBlank(before) && !isBlank(after)

export const forgetWordlessReading = (entryId: string): void => {
  invalidateQueries(['insight', entryId])
}

export const refreshReadingOnFirstWords = (
  before: string,
  saved: Pick<Models.MoodEntry, 'id' | 'reflection'>,
): void => {
  if (!bringsFirstWords(before, saved.reflection)) return
  forgetWordlessReading(saved.id)
  markReadingRequested(saved.id)
  signalInsightReconcile(saved.id)
}
