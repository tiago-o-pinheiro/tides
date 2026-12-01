import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'sun' as const,
  natalTarget: 'asc' as const,
  copy: {},
}

export const transitAspectSunAscConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-asc-conjunction',
  aspect: 'conjunction',
}

export const transitAspectSunAscOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-asc-opposition',
  aspect: 'opposition',
}

export const transitAspectSunAscSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-asc-square',
  aspect: 'square',
}

export const transitAspectSunAscSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-asc-sextile',
  aspect: 'sextile',
}

export const transitAspectSunAscTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-asc-trine',
  aspect: 'trine',
}
