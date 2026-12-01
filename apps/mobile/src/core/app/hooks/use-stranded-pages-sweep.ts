import { useEffect } from 'react'
import { AppState } from 'react-native'
import { isHttpError } from '@tides/http-client'
import type { Models } from '@tides/models'
import { apiClient } from '../../services/auth'
import { readJourneyList } from '../../../modules/tides/hooks/journey-list-cache'
import { type LocalDayRange } from '../../../modules/tides/hooks/use-local-day-range'
import {
  setAsideStrandedEditDrafts,
  settleCommittingNewEntryDrafts,
  type DayEntryLookup,
} from '../../../modules/tides/lib/stranded-pages'

const SWEEP_EVERY_MS = 60 * 1000

const isUnreachable = (error: unknown): boolean =>
  !isHttpError(error) ||
  error.code === 'NETWORK_ERROR' ||
  error.code === 'TIMEOUT' ||
  error.status === 0 ||
  error.status === 401 ||
  error.status === 403 ||
  error.status >= 500

const lookUpDay = async (range: LocalDayRange): Promise<DayEntryLookup> => {
  try {
    const entry = await apiClient.get<Models.MoodEntry | null>('/mood-entries/today', { params: range })
    return { kind: 'found', entry: entry ?? null }
  } catch (error) {
    return isUnreachable(error) ? { kind: 'unreachable' } : { kind: 'found', entry: null }
  }
}

const journeyEntryOf = (entryId: string): Models.MoodEntry | null =>
  readJourneyList().find((entry) => entry.id === entryId) ?? null

const sweepStrandedPages = (): void => {
  void setAsideStrandedEditDrafts({ now: new Date(), entryOf: journeyEntryOf })
  void settleCommittingNewEntryDrafts(lookUpDay)
}

export const useStrandedPagesSweep = (hydrated: boolean): void => {
  useEffect(() => {
    if (!hydrated) return
    sweepStrandedPages()
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') sweepStrandedPages()
    })
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') sweepStrandedPages()
    }, SWEEP_EVERY_MS)
    return () => {
      subscription.remove()
      clearInterval(interval)
    }
  }, [hydrated])
}
