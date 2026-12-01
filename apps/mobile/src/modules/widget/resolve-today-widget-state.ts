import { MOOD_ORB_KEYS } from '../../common/lib/mood-orb-keys'
import type { WidgetPayload } from './payload.types'

const MOOD_SLOT_COUNT = 5
const MIN_INTENSITY = 1
const MAX_INTENSITY = 5

export type TodayWidgetState =
  | { held: false }
  | { held: true; moodIdx: number; moodSlot: number | null; intensityFraction: number | null }

export type ResolveTodayWidgetStateInput = {
  payload: WidgetPayload | null
  renderDayKey: string
}

const isIndex = (value: number | undefined, count: number): value is number =>
  value !== undefined && Number.isInteger(value) && value >= 0 && value < count

const intensityFractionOf = (intensity: number | undefined): number | null => {
  if (intensity === undefined || !Number.isFinite(intensity)) return null
  const clamped = Math.min(MAX_INTENSITY, Math.max(MIN_INTENSITY, intensity))
  return (clamped - MIN_INTENSITY) / (MAX_INTENSITY - MIN_INTENSITY)
}

/**
 * Signed out, offline, a failed fetch, a payload from another day — all of it
 * resolves to the same unheld frame. The widget never reports a problem.
 */
export const resolveTodayWidgetState = ({
  payload,
  renderDayKey,
}: ResolveTodayWidgetStateInput): TodayWidgetState => {
  const today = payload?.today ?? null
  if (today === null) return { held: false }
  if (today.dayKey !== renderDayKey) return { held: false }
  if (!isIndex(today.moodIdx, MOOD_ORB_KEYS.length)) return { held: false }

  return {
    held: true,
    moodIdx: today.moodIdx,
    moodSlot: isIndex(today.moodSlot, MOOD_SLOT_COUNT) ? today.moodSlot : null,
    intensityFraction: intensityFractionOf(today.intensity),
  }
}
