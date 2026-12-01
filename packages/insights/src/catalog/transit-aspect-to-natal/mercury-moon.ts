import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'mercury' as const,
  natalTarget: 'moon' as const,
  copy: {},
}

export const transitAspectMercuryMoonConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-moon-conjunction',
  aspect: 'conjunction',
}

export const transitAspectMercuryMoonOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-moon-opposition',
  aspect: 'opposition',
}

export const transitAspectMercuryMoonSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-moon-square',
  aspect: 'square',
}

export const transitAspectMercuryMoonSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-moon-sextile',
  aspect: 'sextile',
}

export const transitAspectMercuryMoonTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-moon-trine',
  aspect: 'trine',
}
