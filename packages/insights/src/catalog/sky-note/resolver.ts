import type {
  AnticipationFamily,
  InnerIngressPlanet,
  SkyAspectFamily,
  SkyAspectPlanet,
  SkyNoteSelection,
} from '@tides/astro'
import {
  ANTICIPATION_ELIGIBLE_FAMILIES,
  epochDayFromDayKey,
  type FeltLightBucket,
} from '@tides/astro'
import type { Lang } from '../../types'
import { skyAspectPlanetDisplayName } from './planet-display'
import { localizedSignName, toZodiacSign } from './sign-lookup'
import { moonPassageCopy, type MoonPassageTide } from './moon-passage'
import { moonIngressCopy, moonIngressAnticipationCopy } from './moon-ingress'
import { quarterMoonCopy, quarterMoonCopySignFree, type MoonQuarter } from './quarter-moon'
import {
  lunationCopy,
  lunationCopySignFree,
  lunationEclipseCopy,
  lunationAnticipationCopy,
  lunationAnticipationCopySignFree,
  type LunationEvent,
} from './lunation'
import { sunIngressCopy, sunIngressAnticipationCopy } from './sun-ingress'
import {
  innerPlanetIngressCopy,
  innerPlanetIngressAnticipationCopy,
} from './inner-planet-ingress'
import { mercuryStationCopy, type MercuryStationDirection } from './mercury-station'
import { skyAspectCopy } from './sky-aspect'
import { moonGlowCopy } from './moon-glow'
import type { SkyNoteCopy } from './types'

const modPositive = (value: number, size: number): number => ((value % size) + size) % size

const pickCopy = (variants: readonly SkyNoteCopy[], variantIndex: number, lang: Lang): string =>
  variants[modPositive(variantIndex, variants.length)]![lang]

const interpolate = (text: string, replace: Record<string, string>): string =>
  text.replaceAll(/\$\{([^${}]*)\}/g, (placeholder, key: string) => replace[key] ?? placeholder)

export const resolveSkyNote = (
  selection: SkyNoteSelection,
  lang: Lang,
  signFree: boolean = false,
): string | null => {
  switch (selection.family) {
    case 'moon-passage': {
      const sign = toZodiacSign(selection.variables.sign!)
      if (sign === null) return null
      const tide = selection.variables.tide as MoonPassageTide
      return pickCopy(moonPassageCopy[sign][tide], selection.variantIndex, lang)
    }

    case 'moon-ingress': {
      const sign = toZodiacSign(selection.variables.sign!)
      if (sign === null) return null
      return pickCopy(moonIngressCopy[sign], selection.variantIndex, lang)
    }

    case 'quarter-moon': {
      const quarter = selection.variables.quarter as MoonQuarter
      if (signFree) {
        return pickCopy(quarterMoonCopySignFree[quarter], selection.variantIndex, lang)
      }
      const moonSign = localizedSignName(selection.variables.moonSign!, lang)
      const text = pickCopy(quarterMoonCopy[quarter], selection.variantIndex, lang)
      return interpolate(text, { moonSign })
    }

    case 'lunation': {
      const event = selection.variables.event as LunationEvent
      if (selection.variables.isEclipse === 'true') {
        return lunationEclipseCopy[event][lang]
      }
      if (signFree) {
        return pickCopy(lunationCopySignFree[event], selection.variantIndex, lang)
      }
      const moonSign = localizedSignName(selection.variables.moonSign!, lang)
      const text = pickCopy(lunationCopy[event], selection.variantIndex, lang)
      return interpolate(text, { moonSign })
    }

    case 'sun-ingress': {
      const sign = toZodiacSign(selection.variables.sign!)
      if (sign === null) return null
      return sunIngressCopy[sign][lang]
    }

    case 'inner-planet-ingress': {
      const planet = selection.variables.planet as InnerIngressPlanet
      const sign = localizedSignName(selection.variables.sign!, lang)
      const text = pickCopy(innerPlanetIngressCopy[planet], selection.variantIndex, lang)
      return interpolate(text, { sign })
    }

    case 'mercury-station': {
      const direction = selection.variables.direction as MercuryStationDirection
      const sign = localizedSignName(selection.variables.sign!, lang)
      const text = pickCopy(mercuryStationCopy[direction], selection.variantIndex, lang)
      return interpolate(text, { sign })
    }

    case 'sky-aspect': {
      const aspectFamily = selection.variables.aspectFamily as SkyAspectFamily
      const planetA = skyAspectPlanetDisplayName(selection.variables.planetA as SkyAspectPlanet, lang)
      const planetB = skyAspectPlanetDisplayName(selection.variables.planetB as SkyAspectPlanet, lang)
      const text = pickCopy(skyAspectCopy[aspectFamily], selection.variantIndex, lang)
      return interpolate(text, { planetA, planetB })
    }
  }
}

const ANTICIPATION_ELIGIBLE = new Set<string>(ANTICIPATION_ELIGIBLE_FAMILIES)

const ANTICIPATION_FAMILY_OFFSET: Record<AnticipationFamily, number> = {
  lunation: 0,
  'sun-ingress': 2,
  'inner-planet-ingress': 4,
  'moon-ingress': 5,
}

const isAnticipationFamily = (family: string): family is AnticipationFamily =>
  ANTICIPATION_ELIGIBLE.has(family)

export const resolveAnticipation = (
  selection: SkyNoteSelection,
  lang: Lang,
  signFree: boolean = false,
): string | null => {
  if (!isAnticipationFamily(selection.family)) return null
  const rotation =
    epochDayFromDayKey(selection.dayKey) + ANTICIPATION_FAMILY_OFFSET[selection.family]

  switch (selection.family) {
    case 'moon-ingress': {
      const sign = localizedSignName(selection.variables.sign!, lang)
      const text = pickCopy(moonIngressAnticipationCopy, rotation, lang)
      return interpolate(text, { sign })
    }

    case 'lunation': {
      const event = selection.variables.event as LunationEvent
      if (signFree) {
        return pickCopy(lunationAnticipationCopySignFree[event], rotation, lang)
      }
      const moonSign = localizedSignName(selection.variables.moonSign!, lang)
      const text = pickCopy(lunationAnticipationCopy[event], rotation, lang)
      return interpolate(text, { moonSign })
    }

    case 'sun-ingress': {
      const sign = localizedSignName(selection.variables.sign!, lang)
      const text = pickCopy(sunIngressAnticipationCopy, rotation, lang)
      return interpolate(text, { sign })
    }

    case 'inner-planet-ingress': {
      const planet = selection.variables.planet as InnerIngressPlanet
      const sign = localizedSignName(selection.variables.sign!, lang)
      const text = pickCopy(innerPlanetIngressAnticipationCopy[planet], rotation, lang)
      return interpolate(text, { sign })
    }
  }
}

const MOON_GLOW_OFFSET = 0

export const resolveMoonGlow = (
  bucket: FeltLightBucket,
  waxing: boolean,
  dayKey: string,
  lang: Lang,
): string => {
  const tide = waxing ? 'waxing' : 'waning'
  const rotation = epochDayFromDayKey(dayKey) + MOON_GLOW_OFFSET
  return pickCopy(moonGlowCopy[bucket][tide], rotation, lang)
}
