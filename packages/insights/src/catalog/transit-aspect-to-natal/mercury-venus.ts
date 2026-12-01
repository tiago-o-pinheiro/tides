import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'mercury' as const,
  natalTarget: 'venus' as const,
  copy: {},
}

export const transitAspectMercuryVenusConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-venus-conjunction',
  aspect: 'conjunction',
}

export const transitAspectMercuryVenusOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-venus-opposition',
  aspect: 'opposition',
}

export const transitAspectMercuryVenusSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-venus-square',
  aspect: 'square',
}

export const transitAspectMercuryVenusSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-venus-sextile',
  aspect: 'sextile',
}

export const transitAspectMercuryVenusTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-venus-trine',
  aspect: 'trine',
}
