import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'sun' as const,
  natalTarget: 'mercury' as const,
  copy: {},
}

export const transitAspectSunMercuryConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mercury-conjunction',
  aspect: 'conjunction',
}

export const transitAspectSunMercuryOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mercury-opposition',
  aspect: 'opposition',
}

export const transitAspectSunMercurySquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mercury-square',
  aspect: 'square',
}

export const transitAspectSunMercurySextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mercury-sextile',
  aspect: 'sextile',
}

export const transitAspectSunMercuryTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mercury-trine',
  aspect: 'trine',
}
