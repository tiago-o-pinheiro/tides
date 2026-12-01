import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'moon' as const,
  natalTarget: 'asc' as const,
  copy: {},
}

export const transitAspectMoonAscConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-asc-conjunction',
  aspect: 'conjunction',
}

export const transitAspectMoonAscOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-asc-opposition',
  aspect: 'opposition',
}

export const transitAspectMoonAscSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-asc-square',
  aspect: 'square',
}

export const transitAspectMoonAscSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-asc-sextile',
  aspect: 'sextile',
}

export const transitAspectMoonAscTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-asc-trine',
  aspect: 'trine',
}
