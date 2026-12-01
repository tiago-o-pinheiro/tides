import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'sun' as const,
  natalTarget: 'mars' as const,
  copy: {},
}

export const transitAspectSunMarsConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mars-conjunction',
  aspect: 'conjunction',
}

export const transitAspectSunMarsOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mars-opposition',
  aspect: 'opposition',
}

export const transitAspectSunMarsSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mars-square',
  aspect: 'square',
}

export const transitAspectSunMarsSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mars-sextile',
  aspect: 'sextile',
}

export const transitAspectSunMarsTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-mars-trine',
  aspect: 'trine',
}
