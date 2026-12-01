import type { Models } from '@tides/models'
import { formatCount, formatDay, formatPct, sharePct } from '../../core/format'
import { shiftDay, utcDayOf } from '../../core/series'
import { chartTokens } from '../../theme'
import type { Tone } from '../../tones'
import type { CategoryBar } from '../../ui/category-bars'
import type { StackRow } from '../../ui/stacked-bar'

type MoodKey = Models.AdminExplorationMoodKey
type SignKey = Models.AdminExplorationSignKey
type Period = Models.AdminExplorationPeriod

export const MOODS: ReadonlyArray<{ key: MoodKey; label: string; tone: Tone }> = [
  { key: 'bright', label: 'Bright', tone: 'mood-bright' },
  { key: 'at-ease', label: 'At ease', tone: 'mood-at-ease' },
  { key: 'okay', label: 'Okay', tone: 'mood-okay' },
  { key: 'restless', label: 'Restless', tone: 'mood-restless' },
  { key: 'sad', label: 'Sad', tone: 'mood-sad' },
  { key: 'unknown', label: 'Unclassified', tone: 'mood-unclassified' },
]

export const ZODIAC: ReadonlyArray<{ key: Exclude<SignKey, 'unknown'>; label: string }> = [
  { key: 'aries', label: 'Aries' },
  { key: 'taurus', label: 'Taurus' },
  { key: 'gemini', label: 'Gemini' },
  { key: 'cancer', label: 'Cancer' },
  { key: 'leo', label: 'Leo' },
  { key: 'virgo', label: 'Virgo' },
  { key: 'libra', label: 'Libra' },
  { key: 'scorpio', label: 'Scorpio' },
  { key: 'sagittarius', label: 'Sagittarius' },
  { key: 'capricorn', label: 'Capricorn' },
  { key: 'aquarius', label: 'Aquarius' },
  { key: 'pisces', label: 'Pisces' },
]

export const windowText = (window: Models.AdminExploration['window'], now: Date): string =>
  `${formatDay(utcDayOf(window.start), now)} to ${formatDay(shiftDay(utcDayOf(window.end), -1), now)}, UTC`

export const pointsChange = (current: number | null, previous: number | null): string | null => {
  if (current === null || previous === null) return null
  const points = Math.round(current - previous)
  if (points === 0) return 'no change'
  return `${points > 0 ? '+' : '−'}${formatCount(Math.abs(points))} pts`
}

const moodPct = (period: Period, mood: MoodKey): number | null => {
  if (period.observations === 0) return null
  return sharePct(period.moods.find((bucket) => bucket.mood === mood)?.count ?? 0, period.observations)
}

export interface MoodMixRow extends CategoryBar {
  share: number | null
  change: string | null
}

export const moodMix = (current: Period, previous: Period): { rows: MoodMixRow[]; denominator: number } => {
  const shares = MOODS.map((mood) => ({ mood, share: moodPct(current, mood.key), before: moodPct(previous, mood.key) }))
  const ceiling = Math.max(0, ...shares.flatMap(({ share, before }) => [share ?? 0, before ?? 0]))
  const rows = shares.map(({ mood, share, before }) => ({
    key: mood.key,
    label: mood.label,
    tone: mood.tone,
    count: current.moods.find((bucket) => bucket.mood === mood.key)?.count ?? 0,
    tick: before === null || ceiling === 0 ? null : before / ceiling,
    share,
    change: pointsChange(share, before),
  }))
  return { rows, denominator: (current.observations * ceiling) / 100 }
}

export const moodMixValue = (row: MoodMixRow): string =>
  row.change === null ? formatPct(row.share) : `${formatPct(row.share)} · ${row.change}`

export const trendRows = (trend: readonly Models.AdminExplorationDay[], now: Date): StackRow[] =>
  trend.map((day) => ({
    key: day.date,
    label: formatDay(day.date, now),
    values: Object.fromEntries(MOODS.map((mood) => [mood.key, day.moods.find((bucket) => bucket.mood === mood.key)?.count ?? 0])),
  }))

export const signRows = (current: Period): CategoryBar[] =>
  ZODIAC.map((sign) => ({
    key: sign.key,
    label: sign.label,
    count: current.signs.find((bucket) => bucket.sign === sign.key)?.count ?? 0,
    tone: 'data-1',
  }))

export const cellAlpha = (pct: number, columnMax: number): number => {
  const { moodAlphaFloor, moodAlphaCeiling } = chartTokens
  if (columnMax <= 0) return moodAlphaFloor
  return moodAlphaFloor + (moodAlphaCeiling - moodAlphaFloor) * Math.min(1, pct / columnMax)
}

export const columnMaxima = (rows: readonly Models.AdminExplorationSignMoodRow[]): Readonly<Record<string, number>> =>
  Object.fromEntries(
    MOODS.map((mood) => [
      mood.key,
      Math.max(0, ...rows.flatMap((row) => (row.cells ?? []).filter((cell) => cell.mood === mood.key).map((cell) => cell.pct ?? 0))),
    ]),
  )
