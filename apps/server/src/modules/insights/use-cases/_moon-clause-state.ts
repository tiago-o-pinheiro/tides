import type { Prisma } from '@prisma/client'
import { LUNAR_STATIONS, type LunarStation } from '@tides/astro'
import type { InsightItemRepository } from '../repositories/insight-item.repository'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'

export const MOON_CLAUSE_STATE_CADENCE = 'moon-recurrence-state'
export const MOON_CLAUSE_STATE_KEY = 'v1'
const MOON_CLAUSE_STATE_VERSION = 1

/**
 * `offered` records the stations for which the mood clause has been eligible,
 * not the ones a device has drawn — the server cannot observe a render. It errs
 * toward retiring, which is the direction silence should be wrong in.
 */
export type MoonClauseState = {
  offered: LunarStation[]
  retired: LunarStation[]
}

const LUNAR_STATION_VALUES: ReadonlySet<string> = new Set(LUNAR_STATIONS)

const readStations = (value: unknown): LunarStation[] =>
  Array.isArray(value)
    ? value.filter((item): item is LunarStation =>
        typeof item === 'string' && LUNAR_STATION_VALUES.has(item),
      )
    : []

export const parseMoonClauseState = (raw: unknown): MoonClauseState => {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { offered: [], retired: [] }
  }
  const obj = raw as Record<string, unknown>
  return { offered: readStations(obj.offered), retired: readStations(obj.retired) }
}

const withStation = (stations: readonly LunarStation[], station: LunarStation): LunarStation[] =>
  stations.includes(station) ? [...stations] : [...stations, station]

export const nextMoonClauseState = (
  state: MoonClauseState,
  station: LunarStation,
  outcome: { moodEligible: boolean; breaksUnanimity: boolean },
): MoonClauseState => {
  if (outcome.moodEligible) {
    return { offered: withStation(state.offered, station), retired: [...state.retired] }
  }
  if (outcome.breaksUnanimity && state.offered.includes(station)) {
    return { offered: [...state.offered], retired: withStation(state.retired, station) }
  }
  return state
}

export const loadMoonClauseState = async (
  insightRepository: InsightItemRepository,
  userId: string,
): Promise<MoonClauseState> => {
  const row = await insightRepository.getOne({
    where: {
      userId,
      cadence: MOON_CLAUSE_STATE_CADENCE,
      weeklyWindowKey: MOON_CLAUSE_STATE_KEY,
    },
  })
  return parseMoonClauseState(row?.contextJson ?? null)
}

export const saveMoonClauseState = async (
  insightRepository: InsightItemRepository,
  userId: string,
  locale: string,
  state: MoonClauseState,
): Promise<void> => {
  const contextJson = {
    schemaKind: MOON_CLAUSE_STATE_CADENCE,
    version: MOON_CLAUSE_STATE_VERSION,
    offered: state.offered,
    retired: state.retired,
  } as unknown as Prisma.InputJsonValue

  const existing = await insightRepository.getOne({
    where: {
      userId,
      cadence: MOON_CLAUSE_STATE_CADENCE,
      weeklyWindowKey: MOON_CLAUSE_STATE_KEY,
    },
  })

  if (existing) {
    await insightRepository.update({ where: { id: existing.id }, data: { contextJson } })
    return
  }

  try {
    await insightRepository.create({
      data: {
        userId,
        moodEntryId: null,
        cadence: MOON_CLAUSE_STATE_CADENCE,
        source: 'canned',
        locale,
        title: '',
        body: '',
        weeklyWindowKey: MOON_CLAUSE_STATE_KEY,
        contextJson,
      },
    })
  } catch (error) {
    if (!isUniqueConstraintError(error)) throw error
  }
}
