import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'moon' as const,
  natalTarget: 'mercury' as const,
  copy: {},
}

export const transitAspectMoonMercuryConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-mercury-conjunction',
  aspect: 'conjunction',
}

export const transitAspectMoonMercuryOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-mercury-opposition',
  aspect: 'opposition',
}

export const transitAspectMoonMercurySquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-mercury-square',
  aspect: 'square',
}

export const transitAspectMoonMercurySextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-mercury-sextile',
  aspect: 'sextile',
}

export const transitAspectMoonMercuryTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-mercury-trine',
  aspect: 'trine',
}
