import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'sun' as const,
  natalTarget: 'mc' as const,
  copy: {},
}

export const transitAspectSunMcConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mc-conjunction',
  aspect: 'conjunction',
}

export const transitAspectSunMcOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mc-opposition',
  aspect: 'opposition',
}

export const transitAspectSunMcSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mc-square',
  aspect: 'square',
}

export const transitAspectSunMcSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mc-sextile',
  aspect: 'sextile',
}

export const transitAspectSunMcTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mc-trine',
  aspect: 'trine',
}
