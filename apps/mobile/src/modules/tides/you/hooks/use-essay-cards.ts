import { useMemo } from 'react'
import { type Models } from '@tides/models'
import { useAuth } from '../../../../core/services/auth'
import { readAnchorSession } from '../../lib/anchor-session'
import { readAffectFrequency } from '../components/affect-map/lib/read-affect-frequency'
import { essaySaltOf, selectEssayCards, selectKeptEssayCards } from '../lib/select-essay-cards'
import { weekDaylightTrend } from '../lib/week-daylight-trend'
import { useAffectField } from './use-affect-field'
import { useEssays } from './use-essays'
import { useEssayStates } from './use-essay-states'

type EssayCardsView = {
  plate: Models.Essay | null
  kept: readonly Models.Essay[]
  keptFull: boolean
  isReady: boolean
}

const NOT_READY: EssayCardsView = { plate: null, kept: [], keptFull: false, isReady: false }

const latitudeOf = (profileLatitude: number | null): number | null => {
  const { read } = readAnchorSession()
  const latitude = read?.status === 'live' ? read.latitude : profileLatitude
  return latitude !== null && Number.isFinite(latitude) ? latitude : null
}

export const useEssayCards = (safetyActive: boolean): EssayCardsView => {
  const { user } = useAuth()
  const { essays } = useEssays()
  const { states, isResolved: statesResolved } = useEssayStates()
  const { entries, hasField, hasError: fieldFailed } = useAffectField()
  const userId = user?.id ?? null
  const profileLatitude = user?.locationLat ?? null

  return useMemo(() => {
    if (userId === null || !statesResolved || essays.length === 0) return NOT_READY
    // A saved essay belongs to the user's shelf and does not depend on the
    // affect field. Keep the weekly suggestion still until that field settles.
    if (!hasField && !fieldFailed) {
      const saved = selectKeptEssayCards(essays, states)
      return saved.kept.length === 0
        ? NOT_READY
        : { plate: null, ...saved, isReady: true }
    }
    const now = new Date()
    const latitude = latitudeOf(profileLatitude)
    const cards = selectEssayCards({
      essays,
      states,
      affectReading: readAffectFrequency(entries),
      daylightTrend: latitude === null ? null : weekDaylightTrend(now, latitude),
      userSalt: essaySaltOf(userId),
      now,
      safetyActive,
    })
    return { ...cards, isReady: true }
  }, [userId, statesResolved, essays, states, entries, hasField, fieldFailed, safetyActive, profileLatitude])
}
