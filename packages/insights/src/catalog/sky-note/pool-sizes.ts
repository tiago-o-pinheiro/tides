import type { SkyNoteFamily, SkyNotePoolSizes } from '@tides/astro'
import { moonPassageCopy } from './moon-passage'
import { moonIngressCopy } from './moon-ingress'
import { quarterMoonCopy } from './quarter-moon'
import { lunationCopy } from './lunation'
import { innerPlanetIngressCopy } from './inner-planet-ingress'
import { mercuryStationCopy } from './mercury-station'
import { skyAspectCopy } from './sky-aspect'

export const SKY_NOTE_POOL_SIZES: SkyNotePoolSizes = {
  lunation: lunationCopy.new.length,
  'mercury-station': mercuryStationCopy.rx.length,
  'sun-ingress': 1,
  'quarter-moon': quarterMoonCopy.first.length,
  'inner-planet-ingress': innerPlanetIngressCopy.mercury.length,
  'moon-ingress': moonIngressCopy.aries.length,
  'sky-aspect': skyAspectCopy.meeting.length,
  'moon-passage': moonPassageCopy.aries.waxing.length,
} as const

export const SKY_NOTE_FAMILIES: readonly SkyNoteFamily[] = [
  'lunation',
  'mercury-station',
  'sun-ingress',
  'quarter-moon',
  'inner-planet-ingress',
  'moon-ingress',
  'sky-aspect',
  'moon-passage',
] as const
