import {
  civilDayWindow,
  feltLightBucket,
  getSky,
  localDayKeyOf,
  selectAnticipation,
  selectDailySkyNote,
  SKY_NOTE_FAMILY_RANK,
  type SkyNoteFamily,
} from '@tides/astro'
import {
  resolveAnticipation,
  resolveMoonGlow,
  resolveSkyNote,
  SKY_NOTE_POOL_SIZES,
  type Lang,
} from '@tides/insights'

export type DailySkyNote = {
  eventKey: string
  text: string
  family: SkyNoteFamily | null
}

const ANTICIPATION_KEY_PREFIX = 'anticipation:'

const MOON_GLOW_KEY_PREFIX = 'moon-glow:'

/**
 * lunation and quarter-moon are the two phase-progression families that need
 * no zodiac sign to make sense (per .claude/design/sky-note-family-classification.md)
 * — they get sign-free prose instead of disappearing. The other six families
 * are definitionally zodiac events and simply stop firing when the layer is off.
 */
const SIGN_FREE_CAPABLE_FAMILIES: ReadonlySet<SkyNoteFamily> = new Set([
  'lunation',
  'quarter-moon',
])

export const deviceTimeZone = (): string =>
  Intl.DateTimeFormat().resolvedOptions().timeZone

export const dailySkyNoteDayKey = (now: Date, timeZone: string): string =>
  localDayKeyOf(now, timeZone)

/**
 * The always-non-null layer-off fallback (Ruling 2,
 * .claude/design/astrology-layer-qa-design-rulings.md). Reached only when
 * the 8-family ladder has nothing sign-free to offer a layer-off user today
 * — never while astrologyEnabled is true, where moon-passage (rung 8)
 * already covers the quiet-sky case. Illumination/waxing are read at the
 * civil day's midpoint so the line can't flicker mid-day, the same anchor
 * the ladder's own moon-passage rung uses. family stays null: it never
 * competes on the SKY_NOTE_FAMILY_RANK ladder, so any real anticipation
 * event still outranks and displaces it (familyRank(null) = +Infinity).
 */
const buildMoonGlowNote = (
  dayKey: string,
  timeZone: string,
  language: Lang,
): DailySkyNote => {
  const { anchor } = civilDayWindow(dayKey, timeZone)
  const { phase, waxing } = getSky(anchor).moonPhase
  const bucket = feltLightBucket(phase)
  const text = resolveMoonGlow(bucket, waxing, dayKey, language)
  return { eventKey: `${MOON_GLOW_KEY_PREFIX}${dayKey}`, text, family: null }
}

export const buildDailySkyNote = (
  dayKey: string,
  timeZone: string,
  language: Lang,
  astrologyEnabled: boolean,
): DailySkyNote | null => {
  const selection = selectDailySkyNote(dayKey, timeZone, SKY_NOTE_POOL_SIZES)
  if (selection === null) {
    return astrologyEnabled ? null : buildMoonGlowNote(dayKey, timeZone, language)
  }
  if (!astrologyEnabled && !SIGN_FREE_CAPABLE_FAMILIES.has(selection.family)) {
    return buildMoonGlowNote(dayKey, timeZone, language)
  }
  const text = resolveSkyNote(selection, language, !astrologyEnabled)
  if (text === null) return null
  return { eventKey: selection.eventKey, text, family: selection.family }
}

export const buildAnticipationSkyNote = (
  dayKey: string,
  timeZone: string,
  language: Lang,
  astrologyEnabled: boolean,
): DailySkyNote | null => {
  const selection = selectAnticipation(dayKey, timeZone, SKY_NOTE_POOL_SIZES)
  if (selection === null) return null
  if (!astrologyEnabled && !SIGN_FREE_CAPABLE_FAMILIES.has(selection.family)) return null
  const text = resolveAnticipation(selection, language, !astrologyEnabled)
  if (text === null) return null
  return {
    eventKey: `${ANTICIPATION_KEY_PREFIX}${selection.eventKey}`,
    text,
    family: selection.family,
  }
}

export const ANTICIPATION_HOUR = 20

const familyRank = (family: SkyNoteFamily | null): number =>
  family === null ? Number.POSITIVE_INFINITY : SKY_NOTE_FAMILY_RANK[family]

/**
 * Ruling 4: anticipation only displaces today's note once it's eligible
 * (held, or past the evening hour) AND its family ranks the same or
 * strictly higher (lower index) than today's — so a same-day lunation
 * holds the note all day, but a higher-ranked lunation anticipation still
 * displaces a lower-ranked moon-ingress day note. A missing family (older
 * cached widget payloads) ranks lowest, so it never outranks a known one.
 */
export const resolveActiveSkyNote = (
  held: boolean,
  localHour: number,
  today: DailySkyNote | null,
  anticipation: DailySkyNote | null,
): DailySkyNote | null => {
  if (anticipation === null) return today
  if (!held && localHour < ANTICIPATION_HOUR) return today
  if (today === null) return anticipation
  return familyRank(anticipation.family) <= familyRank(today.family) ? anticipation : today
}
