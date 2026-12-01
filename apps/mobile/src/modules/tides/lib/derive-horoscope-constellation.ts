import { getSky } from '@tides/astro'
import type { Models } from '@tides/models'
import type { ConstellationKey } from './constellation-figures'
import { readSign } from './sky-glyph-format'

const readObject = (raw: unknown): Record<string, unknown> | null =>
  raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null

const readZodiacSign = (raw: unknown) =>
  readSign(typeof raw === 'string' ? raw.toLowerCase() : raw)

const readWeekStart = (raw: unknown): Date | null => {
  if (typeof raw !== 'string') return null
  const start = new Date(raw.length === 10 ? `${raw}T12:00:00.000Z` : raw)
  return Number.isNaN(start.getTime()) ? null : start
}

/**
 * Reads only the week's sky, which is identical for every user on the planet.
 * It must never reach `natalTarget`, any `natal*` key, or any profile field:
 * the card leaves the device, and the user's own chart never goes with it.
 */
export const deriveHoroscopeConstellation = (
  insight: Models.InsightItem | null,
): ConstellationKey => {
  const context = readObject(insight?.contextJson) ?? {}

  const lunationSign = readZodiacSign(readObject(context.lunation)?.sign)
  if (lunationSign !== null) return lunationSign

  const sunSeasonSign = readZodiacSign(readObject(context.sunSeason)?.sign)
  if (sunSeasonSign !== null) return sunSeasonSign

  const weekStart = readWeekStart(context.weekStart)
  if (weekStart === null) return 'default'

  return readZodiacSign(getSky(weekStart).sun.sign?.toLowerCase()) ?? 'default'
}
