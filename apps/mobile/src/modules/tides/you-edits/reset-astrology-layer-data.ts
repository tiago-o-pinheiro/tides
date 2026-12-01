import { invalidateQueries } from '@tides/react-kit'
import {
  activeInsightsCache,
  dailyBeatsCache,
  skyEchoCache,
  weeklyHoroscopeCache,
} from '../../../core/services/cache'
import { clearWidgetPayload } from '../../widget'

const ASTROLOGY_QUERY_PREFIXES = [
  ['insights', 'active'],
  ['insight', 'current', 'horoscope'],
  ['glimpse', 'horoscope'],
] as const

export const resetAstrologyLayerData = (): void => {
  activeInsightsCache.clear()
  weeklyHoroscopeCache.clear()
  dailyBeatsCache.clear()
  skyEchoCache.clear()
  void clearWidgetPayload()
  for (const prefix of ASTROLOGY_QUERY_PREFIXES) invalidateQueries(prefix)
}

// Deliberately narrower than resetAstrologyLayerData's list, and it must stay
// narrower. Active insights, sky echo and the daily beats are all written by
// surfaces that keep working sign-free while the layer is off, so sweeping them
// on every boot would delete content the user is entitled to. The horoscope
// cache holds nothing but layer output and has no layer-off write path.
const LAYER_ONLY_CACHES = [weeklyHoroscopeCache] as const

export const clearAstrologyLayerResidue = (astrologyEnabled: boolean): void => {
  if (astrologyEnabled) return
  for (const cache of LAYER_ONLY_CACHES) cache.clear()
}
