import { useEffect, useState } from 'react'
import { type Models } from '@tides/models'
import { useAuth } from '../../../../core/services/auth'
import { journeyCache } from '../../../../core/services/cache'
import { usePremium } from '../../../../core/services/purchases'
import { useTranslate } from '../../../language'
import { readGatheringFacts } from '../../lib/gathering-high-water'
import { type GatheringEntry, selectGathering } from '../../lib/select-gathering'
import { moodWordIndexFromDescriptor } from '../../tides.layout'

const toGatheringEntry = (entry: Models.MoodEntry): GatheringEntry => ({
  id: entry.id,
  capturedAt: entry.capturedAt,
  intensity: entry.intensity,
  moodSlot: entry.moodSlot ?? moodWordIndexFromDescriptor(entry.descriptor) ?? null,
  weather: entry.weather ?? null,
  moonPhase: entry.moonPhase?.phase ? { phase: entry.moonPhase.phase } : null,
})

export const useGathering = (
  enabled: boolean,
  suppressNoticingLane: boolean,
): string | null => {
  const t = useTranslate()
  const { user } = useAuth()
  const { isPremium } = usePremium()
  const userId = user?.id ?? null

  const [body, setBody] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled || userId === null) {
      setBody(null)
      return
    }

    let active = true

    const computeAndApply = (): void => {
      if (!active) return

      const entries = (journeyCache.read() ?? []).map(toGatheringEntry)
      const facts = readGatheringFacts()
      const now = new Date()
      const result = selectGathering({
        facts,
        entries,
        now,
        isPremium,
        astrologyEnabled: false,
        suppressNoticingLane,
      })
      if (result === null) {
        setBody(null)
        return
      }

      const resolvedVars = Object.fromEntries(
        Object.entries(result.vars).map(([name, key]) => [name, t(key)]),
      )
      setBody(t(result.key, resolvedVars))
    }

    if (journeyCache.isHydrated()) {
      computeAndApply()
    } else {
      void journeyCache.whenHydrated().then(computeAndApply)
    }

    return () => {
      active = false
    }
  }, [enabled, userId, isPremium, suppressNoticingLane, t])

  return body
}
