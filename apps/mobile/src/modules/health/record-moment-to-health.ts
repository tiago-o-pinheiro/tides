import * as Sentry from '@sentry/react-native'
import { type Models } from '@tides/models'
import { isAppleHealthSupportedHere } from './apple-health-availability'
import { readAppleHealthEnabled } from './apple-health-pref'
import { canWriteStateOfMind, saveStateOfMind } from './healthkit-adapter'
import { stateOfMindFor } from './state-of-mind-for'

const PENDING_ID_PREFIX = 'pending:'

const reportWriteFailure = (error: unknown): void => {
  const reason = error instanceof Error ? error.message : 'unknown'
  Sentry.captureException(new Error(`apple-health-write-failed: ${reason}`), {
    tags: { operation: 'apple-health-write' },
  })
}

export const recordMomentToHealth = async (entry: Models.MoodEntry): Promise<void> => {
  try {
    if (!isAppleHealthSupportedHere()) return
    if (entry.id.startsWith(PENDING_ID_PREFIX)) return
    if (!(await readAppleHealthEnabled())) return
    const draft = stateOfMindFor(entry)
    if (!draft || !(await canWriteStateOfMind())) return
    await saveStateOfMind({
      ...draft,
      syncIdentifier: entry.id,
      syncVersion: Date.parse(entry.updatedAt),
    })
  } catch (error) {
    reportWriteFailure(error)
  }
}
