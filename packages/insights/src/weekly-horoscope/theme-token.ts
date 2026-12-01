import type { AspectType, PlanetKey } from '@tides/astro'
import type { AngleKey, HoroscopeNatalTarget } from './types'

type AspectClass = 'harmonious' | 'neutral' | 'frictional'

export const aspectClass = (aspectType: AspectType): AspectClass => {
  switch (aspectType) {
    case 'conjunction':
      return 'neutral'
    case 'sextile':
    case 'trine':
      return 'harmonious'
    case 'square':
    case 'opposition':
      return 'frictional'
  }
}

const FLAVOR: Partial<Record<PlanetKey, Record<AspectClass, string>>> = {
  sun: { harmonious: 'warming', neutral: 'lit', frictional: 'exposing' },
  mercury: { harmonious: 'clarifying', neutral: 'quickening', frictional: 'friction' },
  venus: { harmonious: 'tender', neutral: 'sweetening', frictional: 'unsettled' },
  mars: { harmonious: 'activating', neutral: 'igniting', frictional: 'friction' },
  jupiter: { harmonious: 'opening', neutral: 'widening', frictional: 'overreaching' },
  saturn: { harmonious: 'steadying', neutral: 'consolidating', frictional: 'pressuring' },
  uranus: { harmonious: 'quickening', neutral: 'awakening', frictional: 'disrupting' },
  neptune: { harmonious: 'softening', neutral: 'dissolving', frictional: 'blurring' },
  pluto: { harmonious: 'deepening', neutral: 'transforming', frictional: 'compelling' },
}

const PLANET_DOMAIN: Record<PlanetKey, string> = {
  sun: 'vitality',
  moon: 'feeling',
  mercury: 'speech',
  venus: 'values',
  mars: 'drive',
  jupiter: 'outlook',
  saturn: 'commitments',
  uranus: 'undercurrent',
  neptune: 'undercurrent',
  pluto: 'undercurrent',
}

const ANGLE_DOMAIN: Record<AngleKey, string> = {
  asc: 'visibility',
  mc: 'vocation',
  dsc: 'partnership',
  ic: 'roots',
}

const domainFor = (target: HoroscopeNatalTarget): string | undefined =>
  target.kind === 'planet' ? PLANET_DOMAIN[target.key] : ANGLE_DOMAIN[target.key]

export const themeToken = (
  transitPlanet: PlanetKey,
  natalTarget: HoroscopeNatalTarget,
  aspectType: AspectType,
): string => {
  const flavor = FLAVOR[transitPlanet]?.[aspectClass(aspectType)]
  const domain = domainFor(natalTarget)

  if (flavor === undefined || domain === undefined) {
    const flavorOrShifting = flavor ?? 'shifting'
    const targetKey = natalTarget.key
    console.warn(
      `[themeToken] fallback fired: transit=${transitPlanet} target=${natalTarget.kind}:${targetKey} aspect=${aspectType} → ${flavorOrShifting}-shift`,
    )
    return `${flavorOrShifting}-shift`
  }

  return `${flavor}-${domain}`
}
