import { useMemo } from 'react'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { useAuth } from '../../../../../core/services/auth'
import { usePremium } from '../../../../../core/services/purchases'
import { useLanguage, useTranslate } from '../../../../language'
import { useWeeklyHoroscope } from '../../../hooks/use-weekly-horoscope'
import { deriveReadingProps } from '../../../lib/derive-reading-props'
import { hasNatalInputs } from '../../../you'
import { astrologyOn } from '../../../lib/astrology-on'
import { selectTopSlot } from '../../lib/select-top-slot'
import type { TopSlotProps } from '../top-slot.types'

export type UseTopSlotResult = {
  slot: TopSlotProps
  retryHoroscope: () => Promise<void>
}

const deviceTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone

/**
 * The horoscope glimpse cannot reach this slot: `/insights/horoscope` refuses
 * to compose a reading for a free account, and the glimpse route answers with
 * transient *card* insights, which the almanac has no holder for. Passing a
 * live `glimpse.active` here would spend the user's one glimpse per cooldown
 * to render nothing, so the flag stays false until the glimpse has a holder
 * on this page again.
 */
const GLIMPSE_HAS_NO_HOLDER_HERE = false

export const useTopSlot = (onOpenPaywall?: (() => void) | undefined): UseTopSlotResult => {
  const t = useTranslate()
  const { language } = useLanguage()
  const { user } = useAuth()
  const { isPremium } = usePremium()
  const reduceMotion = useReduceMotion()

  const layerOn = astrologyOn(user, usePlatformFeature('astrology'))
  const { horoscope, status, retry } = useWeeklyHoroscope(
    isPremium && layerOn && hasNatalInputs(user),
  )

  const slot = useMemo((): TopSlotProps => {
    const kind = selectTopSlot({
      isPremium,
      horoscopeStatus: status,
      glimpseActive: GLIMPSE_HAS_NO_HOLDER_HERE,
      layerOn,
    })

    if (kind === 'pending') return { kind: 'pending' }

    if (kind === 'invitation') {
      return onOpenPaywall === undefined ? { kind: 'none' } : { kind: 'invitation', onOpenPaywall }
    }

    if (kind === 'reading') {
      const props = deriveReadingProps({
        isPremium,
        status,
        horoscope,
        language,
        t,
        timeZone: deviceTimeZone(),
        reduceMotion,
      })
      return props === null ? { kind: 'none' } : { kind: 'reading', props }
    }

    return { kind: 'none' }
  }, [isPremium, status, layerOn, onOpenPaywall, horoscope, language, t, reduceMotion])

  return { slot, retryHoroscope: retry }
}
