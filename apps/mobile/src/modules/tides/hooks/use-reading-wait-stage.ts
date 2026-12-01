import { useEffect, useState } from 'react'
import {
  readingWaitNextStageInMs,
  readingWaitStageOf,
  type ReadingWaitStage,
} from '../../../common/lib/reading-wait-stage'
import { subscribeInsightReconcile } from './insight-reconcile-signal'
import { readingRequestedAt } from './reading-wait-clock'

export type ReadingWaitEntry = {
  id: string
  capturedAt?: string | undefined
}

const capturedOnDeviceAt = (capturedAt: string | undefined): number | undefined => {
  const capturedMs = capturedAt === undefined ? Number.NaN : Date.parse(capturedAt)
  return Number.isFinite(capturedMs) ? capturedMs : undefined
}

const elapsedSince = (entry: ReadingWaitEntry): number => {
  const startedAt = readingRequestedAt(entry.id) ?? capturedOnDeviceAt(entry.capturedAt)
  if (startedAt === undefined) return Number.POSITIVE_INFINITY
  const elapsed = Date.now() - startedAt
  return elapsed < 0 ? Number.POSITIVE_INFINITY : elapsed
}

export const useReadingWaitStage = (entry: ReadingWaitEntry | null): ReadingWaitStage => {
  const [, setTick] = useState(0)
  const entryId = entry?.id ?? null

  useEffect(() => {
    if (entryId === null) return undefined
    return subscribeInsightReconcile((reconciledId) => {
      if (reconciledId === entryId) setTick((count) => count + 1)
    })
  }, [entryId])

  const elapsed = entry === null ? 0 : elapsedSince(entry)

  useEffect(() => {
    if (entry === null) return undefined
    const untilNext = readingWaitNextStageInMs(elapsedSince(entry))
    if (untilNext === null) return undefined
    const timer = setTimeout(() => setTick((count) => count + 1), untilNext)
    return () => clearTimeout(timer)
  })

  return readingWaitStageOf(elapsed)
}
