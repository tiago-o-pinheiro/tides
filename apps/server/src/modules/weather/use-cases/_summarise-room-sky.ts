import { type Models } from '@tides/models'
import {
  HALF_SHARE,
  MIN_COVERAGE,
  MIN_DISTINCT_CELLS,
  MIN_LOCATED_USERS,
  MOST_SHARE,
} from '../../../services/weather/room-sky.config'
import { type RoomSkyCellCondition } from './_room-sky-grid'

// A head count and a sky, and structurally nothing else. The census reads
// "User" alone and this shape cannot express a mood field, which is what keeps
// the Terms' promise — no other user can see what you wrote — true by
// construction rather than by intention. "And weight it by how many people
// checked in" is the sentence that breaks it: it needs MoodEntry, and the room
// must never read MoodEntry.
export type RoomSkyCellReading = {
  userCount: number
  condition: RoomSkyCellCondition
}

export type SummariseRoomSkyInput = {
  readings: readonly RoomSkyCellReading[]
  locatedUserTotal: number
  computedAt: string
}

const HALF_ELIGIBLE_CONDITIONS: readonly RoomSkyCellCondition[] = ['clear', 'cloud', 'rain']

const weightByCondition = (
  readings: readonly RoomSkyCellReading[],
): Map<RoomSkyCellCondition, number> => {
  const weights = new Map<RoomSkyCellCondition, number>()
  for (const reading of readings) {
    weights.set(reading.condition, (weights.get(reading.condition) ?? 0) + reading.userCount)
  }
  return weights
}

const heaviestCondition = (
  weights: Map<RoomSkyCellCondition, number>,
): { condition: RoomSkyCellCondition; weight: number } | null => {
  const ranked = [...weights.entries()].sort(
    ([conditionA, weightA], [conditionB, weightB]) =>
      weightB - weightA || conditionA.localeCompare(conditionB),
  )
  const heaviest = ranked[0]
  if (heaviest === undefined) return null
  return { condition: heaviest[0], weight: heaviest[1] }
}

export const summariseRoomSky = ({
  readings,
  locatedUserTotal,
  computedAt,
}: SummariseRoomSkyInput): Models.RoomSky | null => {
  if (readings.length < MIN_DISTINCT_CELLS) return null

  const describedPopulation = readings.reduce((sum, reading) => sum + reading.userCount, 0)
  if (describedPopulation < MIN_LOCATED_USERS) return null
  if (locatedUserTotal <= 0) return null
  if (describedPopulation / locatedUserTotal < MIN_COVERAGE) return null

  const heaviest = heaviestCondition(weightByCondition(readings))
  if (heaviest === null) return null

  const share = heaviest.weight / describedPopulation
  if (share >= MOST_SHARE) return { condition: heaviest.condition, share: 'most', computedAt }
  if (share >= HALF_SHARE && HALF_ELIGIBLE_CONDITIONS.includes(heaviest.condition)) {
    return { condition: heaviest.condition, share: 'half', computedAt }
  }
  return { condition: 'scattered', computedAt }
}
