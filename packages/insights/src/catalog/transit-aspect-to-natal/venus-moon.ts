import type { TransitAspectToNatalTemplate } from '../../types'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'venus' as const,
  natalTarget: 'moon' as const,
  copy: {},
}

export const transitAspectVenusMoonConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-moon-conjunction',
  aspect: 'conjunction',
}

export const transitAspectVenusMoonOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-moon-opposition',
  aspect: 'opposition',
}

export const transitAspectVenusMoonSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-moon-square',
  aspect: 'square',
}

export const transitAspectVenusMoonSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-moon-sextile',
  aspect: 'sextile',
}

export const transitAspectVenusMoonTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-moon-trine',
  aspect: 'trine',
}
