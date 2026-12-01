import { aspectFamilyOf } from './aspect-family'
import { aspectArchetypes } from './catalog/aspect-archetypes'
import {
  composeAspectHouseOverlay,
  stitchInnerPlanetFullByHouse,
  stitchMoonMoodFullByNatalHouse,
  stitchSeasonalSunFullByHouse,
} from './stitch-composer'
import type {
  AspectArchetypeKey,
  CurrentMoonMoodTemplate,
  GetCopyOptions,
  InnerPlanetInSignTemplate,
  InsightTemplate,
  Lang,
  LangCopy,
  PhasedAspectCopy,
  SeasonalSunSignTemplate,
  Tier,
  TransitAspectToNatalTemplate,
  WindowPhase,
} from './types'

const resolveLang = (copy: LangCopy | undefined, lang: Lang): string | undefined =>
  copy?.[lang] ?? copy?.en

const resolveBespokeAspect = (
  slot: PhasedAspectCopy | undefined,
  lang: Lang,
  phase: 'applying' | 'separating' | 'unknown' | undefined,
): string | undefined => {
  if (phase === 'applying') return resolveLang(slot?.applying, lang)
  if (phase === 'separating') return resolveLang(slot?.separating, lang)
  return resolveLang(slot?.applying ?? slot?.separating, lang)
}

const resolveAspectArchetype = (
  template: TransitAspectToNatalTemplate,
  lang: Lang,
  phase: 'applying' | 'separating' | 'unknown' | undefined,
): string | undefined => {
  const key = `${template.transitPlanet}__${template.natalTarget}` as AspectArchetypeKey
  const familyCopy = aspectArchetypes[key]?.[aspectFamilyOf(template.aspect)]
  if (phase === 'applying') return resolveLang(familyCopy?.applying, lang)
  if (phase === 'separating') return resolveLang(familyCopy?.separating, lang)
  return resolveLang(familyCopy?.applying ?? familyCopy?.separating, lang)
}

export const getCopy = (
  template: InsightTemplate,
  tier: Tier,
  lang: Lang,
  options: GetCopyOptions = {},
): string | undefined => {
  if (tier !== 'full') return undefined

  switch (template.type) {
    case 'seasonal-sun-sign': {
      const phase: WindowPhase = options.windowPhase ?? 'mid'
      const house = options.natalHouse
      if (house === undefined) return resolveLang(template.copy.baseline?.[phase], lang)
      const bespoke = template.copy.full?.byHouse?.[house]?.[phase]
      return (
        resolveLang(bespoke, lang) ??
        stitchSeasonalSunFullByHouse(
          template as SeasonalSunSignTemplate,
          house,
          lang,
          phase,
        ) ??
        resolveLang(template.copy.baseline?.[phase], lang)
      )
    }

    case 'inner-planet-in-sign': {
      const house = options.natalHouse
      const bespoke = house === undefined ? undefined : template.copy.full?.byHouse?.[house]
      const bespokeCopy = resolveLang(bespoke, lang)
      if (bespokeCopy !== undefined) return bespokeCopy
      if (house !== undefined && options.housesReliable === true) {
        const composed = stitchInnerPlanetFullByHouse(
          template as InnerPlanetInSignTemplate,
          house,
          lang,
        )
        if (composed !== undefined) return composed
      }
      return resolveLang(template.copy.full?.default, lang)
    }

    case 'transit-aspect-to-natal': {
      const phase = options.phase
      const body =
        resolveBespokeAspect(template.copy.full, lang, phase) ??
        resolveAspectArchetype(template, lang, phase)
      return composeAspectHouseOverlay(body, {
        tier: 'full',
        housesReliable: options.housesReliable,
        natalHouse: options.natalHouse,
        lang,
      })
    }

    case 'lunar-event-on-natal': {
      const slot = template.copy.full
      if (options.deixis === 'window') {
        const windowCopy = resolveLang(slot?.window, lang)
        if (windowCopy !== undefined) return windowCopy
      }
      return resolveLang(slot?.default, lang)
    }

    case 'current-moon-mood': {
      const fullSlot = template.copy.full
      const house = options.natalHouse
      if (house !== undefined) {
        const bespoke = resolveLang(fullSlot?.byNatalHouse?.[house], lang)
        if (bespoke !== undefined) return bespoke
        const composed = stitchMoonMoodFullByNatalHouse(
          template as CurrentMoonMoodTemplate,
          house,
          lang,
        )
        if (composed !== undefined) return composed
      }
      return resolveLang(fullSlot?.default, lang)
    }

    case 'mercury-retrograde':
      return resolveLang(template.copy.full?.default, lang)
  }
}
