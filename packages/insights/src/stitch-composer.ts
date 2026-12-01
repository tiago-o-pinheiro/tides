import { aspectHouseOverlay } from './catalog/aspect-house-overlay'
import { houseArchetypes } from './catalog/house-archetypes'
import { innerPlanetHouseArchetypes } from './catalog/inner-planet-house-archetypes'
import { moonMoodHouseArchetypes } from './catalog/moon-mood-house-archetypes'
import type {
  CurrentMoonMoodTemplate,
  HouseNumber,
  InnerPlanetInSignTemplate,
  Lang,
  SeasonalSunSignTemplate,
  Tier,
  WindowPhase,
} from './types'

const EM_DASH = '—'

export const extractSignOpener = (minimalCopy: string): string | undefined => {
  const emDashIdx = minimalCopy.indexOf(EM_DASH)
  const searchFrom = emDashIdx === -1 ? 0 : emDashIdx
  const periodIdx = minimalCopy.indexOf('.', searchFrom)
  if (periodIdx === -1) return undefined
  return minimalCopy.slice(0, periodIdx + 1)
}

export const normalizeArchetypeBody = (archetype: string): string | undefined => {
  if (!archetype.startsWith(', ')) return undefined
  const trimmed = archetype.slice(2)
  if (trimmed.length === 0) return undefined
  const firstChar = trimmed.charAt(0).toUpperCase()
  return firstChar + trimmed.slice(1)
}

const resolveSignOpener = (
  template: SeasonalSunSignTemplate,
  lang: Lang,
  windowPhase: WindowPhase,
): string | undefined => {
  const phasedSlot = template.copy.baseline?.[windowPhase]
  if (!phasedSlot) return undefined
  const minimalString = phasedSlot[lang]
  if (!minimalString) return undefined
  return extractSignOpener(minimalString)
}

export const stitchSeasonalSunFullByHouse = (
  template: SeasonalSunSignTemplate,
  house: HouseNumber,
  lang: Lang,
  windowPhase: WindowPhase,
): string | undefined => {
  const archetypeSlot = houseArchetypes[house][windowPhase]
  if (!archetypeSlot) return undefined
  const renderLang =
    resolveSignOpener(template, lang, windowPhase) && archetypeSlot[lang]
      ? lang
      : 'en'
  const opener = resolveSignOpener(template, renderLang, windowPhase)
  if (!opener) return undefined
  const archetypeString = archetypeSlot[renderLang] ?? archetypeSlot.en
  if (!archetypeString) return undefined
  const normalizedBody = normalizeArchetypeBody(archetypeString)
  if (!normalizedBody) return undefined
  return opener + ' ' + normalizedBody
}

export const stitchMoonMoodFullByNatalHouse = (
  template: CurrentMoonMoodTemplate,
  house: HouseNumber,
  lang: Lang,
): string | undefined => {
  const archetypeSlot = moonMoodHouseArchetypes[house]
  if (!archetypeSlot) return undefined
  const renderLang =
    template.composerOpener?.[lang] && archetypeSlot[lang] ? lang : 'en'
  const opener = template.composerOpener?.[renderLang] ?? template.composerOpener?.en
  if (!opener) return undefined
  const archetypeString = archetypeSlot[renderLang] ?? archetypeSlot.en
  if (!archetypeString) return undefined
  return opener + archetypeString
}

export const composeAspectHouseOverlay = (
  body: string | undefined,
  context: {
    tier: Tier
    housesReliable: boolean | undefined
    natalHouse: HouseNumber | undefined
    lang: Lang
  },
): string | undefined => {
  if (body === undefined) return undefined
  if (context.tier !== 'full') return body
  if (context.housesReliable !== true) return body
  if (context.natalHouse === undefined) return body
  const overlaySlot = aspectHouseOverlay[context.natalHouse]
  if (!overlaySlot) return body
  const overlayString = overlaySlot[context.lang]
  if (!overlayString) return body
  return body + ' ' + overlayString
}

export const stitchInnerPlanetFullByHouse = (
  template: InnerPlanetInSignTemplate,
  house: HouseNumber,
  lang: Lang,
): string | undefined => {
  const fullSlot = template.copy.full?.default
  if (!fullSlot) return undefined
  const archetypeSlot = innerPlanetHouseArchetypes[house]
  if (!archetypeSlot) return undefined
  const renderLang = fullSlot[lang] && archetypeSlot[lang] ? lang : 'en'
  const fullString = fullSlot[renderLang] ?? fullSlot.en
  if (!fullString) return undefined
  const opener = extractSignOpener(fullString)
  if (!opener) return undefined
  const archetypeString = archetypeSlot[renderLang] ?? archetypeSlot.en
  if (!archetypeString) return undefined
  const normalizedBody = normalizeArchetypeBody(archetypeString)
  if (!normalizedBody) return undefined
  return opener + ' ' + normalizedBody
}
