import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'mercury' as const,
  natalTarget: 'sun' as const,
  copy: {},
}

export const transitAspectMercurySunConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-sun-conjunction',
  aspect: 'conjunction',
}

export const transitAspectMercurySunOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-sun-opposition',
  aspect: 'opposition',
}

export const transitAspectMercurySunSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-sun-square',
  aspect: 'square',
}

export const transitAspectMercurySunSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-sun-sextile',
  aspect: 'sextile',
}

export const transitAspectMercurySunTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mercury-sun-trine',
  aspect: 'trine',
}
