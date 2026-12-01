import type { PatternCopyVariants } from './types'
import {
  brightCopy,
  cloudCopy,
  daylightCopy,
  humidityCopy,
  rainCopy,
  warmthCopy,
  weatherKindCopy,
  windCopy,
} from './weather-copy'
import { moonPhaseCopy, moonSignCopy, natalMoonCopy } from './lunar-copy'
import { pressureFallCopy, rainLeadCopy } from './premium-copy'

export const PATTERN_COPY: Record<string, PatternCopyVariants> = {
  'pattern-warmth': warmthCopy,
  'pattern-humidity': humidityCopy,
  'pattern-cloud': cloudCopy,
  'pattern-wind': windCopy,
  'pattern-rain': rainCopy,
  'pattern-bright': brightCopy,
  'pattern-daylight': daylightCopy,
  'pattern-weather-kind': weatherKindCopy,
  'pattern-moon-phase': moonPhaseCopy,
  'pattern-pressure-fall': pressureFallCopy,
  'pattern-rain-lead': rainLeadCopy,
  'pattern-moon-sign': moonSignCopy,
  'pattern-natal-moon': natalMoonCopy,
}
