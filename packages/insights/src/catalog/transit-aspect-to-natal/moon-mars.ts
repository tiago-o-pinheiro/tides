import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'moon' as const,
  natalTarget: 'mars' as const,
  copy: {},
}

export const transitAspectMoonMarsConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-mars-conjunction',
  aspect: 'conjunction',
}

export const transitAspectMoonMarsOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-mars-opposition',
  aspect: 'opposition',
}

export const transitAspectMoonMarsSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-mars-square',
  aspect: 'square',
}

export const transitAspectMoonMarsSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-mars-sextile',
  aspect: 'sextile',
}

export const transitAspectMoonMarsTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-mars-trine',
  aspect: 'trine',
}
