import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'mercury' as const,
  natalTarget: 'mars' as const,
  copy: {},
}

export const transitAspectMercuryMarsConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-mars-conjunction',
  aspect: 'conjunction',
}

export const transitAspectMercuryMarsOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-mars-opposition',
  aspect: 'opposition',
}

export const transitAspectMercuryMarsSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-mars-square',
  aspect: 'square',
}

export const transitAspectMercuryMarsSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-mars-sextile',
  aspect: 'sextile',
}

export const transitAspectMercuryMarsTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-mars-trine',
  aspect: 'trine',
}
