import { useEffect, useState } from 'react'
import { getSky } from '@tides/astro'
import { type Models } from '@tides/models'
import { useAuth } from '../../../../../core/services/auth'
import {
  journeyCache,
  lightReflectionCache,
  type PersistedLightReflection,
} from '../../../../../core/services/cache'
import { useAwarenessView } from '../../../awareness/hooks/use-awareness-view'
import { carryingMoreStandsBack } from '../../../awareness/lib/carrying-more-stands-back'
import { moodWordIndexFromDescriptor } from '../../../tides.layout'
import {
  type LightCategory,
  type LightReflection,
  type LightReflectionEntry,
  type LightReflectionState,
  localDateString,
  selectLightReflection,
} from '../lib/select-light-reflection'

const toLightEntry = (entry: Models.MoodEntry): LightReflectionEntry => {
  const moodSlot =
    entry.moodSlot ?? moodWordIndexFromDescriptor(entry.descriptor) ?? null
  return {
    id: entry.id,
    capturedAt: entry.capturedAt,
    intensity: entry.intensity,
    moodSlot,
    weather: entry.weather ?? null,
  }
}

const isCategory = (value: string): value is LightCategory =>
  value === 'recap' || value === 'invite'

const toState = (
  persisted: PersistedLightReflection | null,
): LightReflectionState | null => {
  if (persisted === null) return null
  if (!isCategory(persisted.category)) return null
  return {
    localDate: persisted.localDate,
    category: persisted.category,
    key: persisted.key as LightReflectionState['key'],
    ...(persisted.weekdayIndex !== undefined
      ? { weekdayIndex: persisted.weekdayIndex }
      : {}),
  }
}

export const useLightReflection = (): LightReflection | null => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const { view: awarenessView } = useAwarenessView({ refreshOnMount: false })
  const standsBack = carryingMoreStandsBack(awarenessView)

  const [reflection, setReflection] = useState<LightReflection | null>(null)

  useEffect(() => {
    if (userId === null) {
      setReflection(null)
      return
    }

    let active = true

    const computeAndApply = (): void => {
      if (!active) return

      const entries = (journeyCache.read() ?? []).map(toLightEntry)
      const now = new Date()
      const sky = getSky(now)
      if (sky.degraded === true) {
        setReflection(null)
        return
      }
      const moon = {
        phase: sky.moonPhase.phase,
        illumination: sky.moonPhase.illumination,
        waxing: sky.moonPhase.waxing,
      }

      const result = selectLightReflection({
        entries,
        moon,
        now,
        lastShown: toState(lightReflectionCache.read()),
        carryingMoreStandsBack: standsBack,
        omitSuperlatives: true,
      })

      if (result.shouldPersist && result.reflection) {
        lightReflectionCache.write({
          localDate: localDateString(now),
          category: result.reflection.category,
          key: result.reflection.key,
          ...(result.reflection.weekdayIndex !== undefined
            ? { weekdayIndex: result.reflection.weekdayIndex }
            : {}),
        })
      }

      setReflection(result.reflection)
    }

    if (journeyCache.isHydrated() && lightReflectionCache.isHydrated()) {
      computeAndApply()
    } else {
      void Promise.all([
        journeyCache.whenHydrated(),
        lightReflectionCache.whenHydrated(),
      ]).then(computeAndApply)
    }

    return () => {
      active = false
    }
  }, [userId, standsBack])

  return reflection
}
