import type { WeeklySkySnapshot, WeeklyZodiacSign, ZodiacSign } from '@tides/insights'
import type { SkyMotifTable } from './sky-motif-table'

const WORLD_PREAMBLE =
  'Keep the rendering, camera, palette and soft sculpted porous-matte dune forms of the supplied reference images: the same world and low intimate camera, deep night blue-black #0f1519 and #182127, dunes #1c2a33, sage #8a9a91 at low light, sandstone only as faint rim light.'

const BRASS_LINEWORK =
  'Brass line-work #caa45e, hairline thin (1-2 px at 1536 wide), low brightness: not neon, no glow, no bloom. Stars are tiny points.'

const COMPOSITION_RULES =
  'The lower quarter is calm, dark, low in detail, real dune surface to the bottom edge with no fade or vignette. Main subject in the central horizontal band; the top 60% must stay meaningful.'

const HARD_RULES =
  'HARD RULES: the sky holds only stars and thin brass lines. No text, letters or numbers; no zodiac glyphs or sign symbols of any kind; no people, faces, hands, silhouettes; no moon of any kind (no crescent, no disc, no glowing circle, no halo); every circle is an open thin ring or orbit line; no sun; no planets as discs; no buildings or furniture; no fire, confetti, storm or drama; no purple or magenta. The ground holds only dunes, stone and water: no objects, rings, discs, basins or round pools on it. One image, no borders or labels.'

const TABLE_SIGN: Record<WeeklyZodiacSign, ZodiacSign> = {
  Aries: 'aries',
  Taurus: 'taurus',
  Gemini: 'gemini',
  Cancer: 'cancer',
  Leo: 'leo',
  Virgo: 'virgo',
  Libra: 'libra',
  Scorpio: 'scorpio',
  Sagittarius: 'sagittarius',
  Capricorn: 'capricorn',
  Aquarius: 'aquarius',
  Pisces: 'pisces',
}

const signClauseOf = (snapshot: WeeklySkySnapshot, table: SkyMotifTable): string => {
  const row = table.bySign[TABLE_SIGN[snapshot.sunSign]]
  return `Light: ${row.light}. Landform: ${row.landform}. Stars: ${row.constellation}.`
}

const lunationClauseOf = (snapshot: WeeklySkySnapshot, table: SkyMotifTable): string | null => {
  const { lunation } = snapshot
  if (lunation === null) return null
  const kind = lunation.isEclipse ? 'eclipse' : lunation.event
  return `Sky: ${table.byLunation[kind].sky}.`
}

const aspectClauseOf = (snapshot: WeeklySkySnapshot, table: SkyMotifTable): string | null =>
  snapshot.aspect === null ? null : `Lines: ${table.byAspect[snapshot.aspect.type].lines}.`

const stationClauseOf = (snapshot: WeeklySkySnapshot, table: SkyMotifTable): string | null =>
  snapshot.station === null ? null : `Motion: ${table.byStation[snapshot.station.kind].lines}.`

export const buildWeeklySkyPrompt = (snapshot: WeeklySkySnapshot, table: SkyMotifTable): string =>
  [
    WORLD_PREAMBLE,
    signClauseOf(snapshot, table),
    lunationClauseOf(snapshot, table),
    aspectClauseOf(snapshot, table),
    stationClauseOf(snapshot, table),
    BRASS_LINEWORK,
    COMPOSITION_RULES,
    HARD_RULES,
  ]
    .filter((clause): clause is string => clause !== null)
    .join('\n')
