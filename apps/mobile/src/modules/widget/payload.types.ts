import type { SkyNoteFamily } from '@tides/astro'
import type { SupportedLocale } from '@tides/translations'

export const WIDGET_PAYLOAD_VERSION = 1
export const WIDGET_DAY_HORIZON = 7

/**
 * `skyNoteFamily`/`anticipationFamily` are additive (Ruling 4 precedence).
 * A payload written before they existed carries neither — the reader treats
 * a missing family as unranked (lowest precedence), never as "same family",
 * which is exactly the old unconditional-swap behaviour for those payloads.
 */
export type WidgetDay = {
  dayKey: string
  skyNoteText: string | null
  anticipationText: string | null
  phaseName: string | null
  moonSignName: string | null
  illumination: number | null
  waxing: boolean | null
  skyNoteFamily?: SkyNoteFamily | null
  anticipationFamily?: SkyNoteFamily | null
}

/**
 * Additive only. A payload written by an older app version carries neither
 * `moodSlot` nor `intensity`; every reader must treat both as unknown rather
 * than as absent state — a missing `moodSlot` means "we don't know the word",
 * never "there is no entry".
 */
export type WidgetToday = {
  dayKey: string
  moodIdx: number
  moodSlot?: number
  intensity?: number
} | null

/**
 * `southern` is the sign of the user's own latitude, never their locale — `pt-br`
 * maps to both hemispheres and `es` to a dozen countries on both sides. A reader
 * must treat its absence as `false`, which is exactly what every already-installed
 * client draws today.
 */
export type WidgetPayload = {
  version: typeof WIDGET_PAYLOAD_VERSION
  locale: SupportedLocale
  timeZone: string
  days: WidgetDay[]
  today: WidgetToday
  southern?: boolean
}
