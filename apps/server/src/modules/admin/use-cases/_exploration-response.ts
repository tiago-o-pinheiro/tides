import type { Models } from '@tides/models'
import type {
  ExplorationAggregate,
  ExplorationProductAggregate,
} from '../types/admin-exploration.types'
import { round1 } from './_admin-helpers'

export const EXPLORATION_MINIMUM_SEGMENT_USERS = 10
export const EXPLORATION_MOODS: Models.AdminExplorationMoodKey[] = [
  'bright',
  'at-ease',
  'okay',
  'restless',
  'sad',
  'unknown',
]
export const EXPLORATION_SIGNS: Models.AdminExplorationSignKey[] = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
  'unknown',
]

const percentage = (count: number, total: number): number | null =>
  total === 0 ? null : round1((count / total) * 100)

export const explorationMoodBuckets = (
  rows: ExplorationAggregate[],
  denominator: number,
): Models.AdminExplorationMoodBucket[] =>
  EXPLORATION_MOODS.map((mood, slot) => {
    const key = slot === 5 ? null : slot
    const count = rows.find((row) => row.mood === key)?.observations ?? 0
    return { mood, count, pct: percentage(count, denominator) }
  })

export const explorationPeriod = (
  aggregates: ExplorationAggregate[],
  product: ExplorationProductAggregate | undefined,
  period: ExplorationAggregate['period'],
): Models.AdminExplorationPeriod => {
  const rows = aggregates.filter((row) => row.period === period)
  const total = rows.find((row) => row.kind === 'total')
  const observations = total?.observations ?? 0
  const distinctUsers = total?.users ?? 0
  const signRows = rows.filter((row) => row.kind === 'sign')
  const signEligibleUsers = signRows
    .filter((row) => row.sign !== 'unknown')
    .reduce((sum, row) => sum + row.users, 0)
  const moods = explorationMoodBuckets(
    rows.filter((row) => row.kind === 'mood'),
    observations,
  )
  const signs = EXPLORATION_SIGNS.map((sign) => {
    const count = signRows.find((row) => row.sign === sign)?.users ?? 0
    return { sign, count, pct: sign === 'unknown' ? null : percentage(count, signEligibleUsers) }
  })
  const moodBySign = EXPLORATION_SIGNS.map((sign) => {
    const row = signRows.find((entry) => entry.sign === sign)
    const users = row?.users ?? 0
    const count = row?.observations ?? 0
    const suppressed = users < EXPLORATION_MINIMUM_SEGMENT_USERS
    return {
      sign,
      distinctUsers: users,
      observations: count,
      suppressed,
      cells: suppressed
        ? null
        : explorationMoodBuckets(
            rows.filter((entry) => entry.kind === 'cross' && entry.sign === sign),
            count,
          ),
    }
  })
  return {
    observations,
    distinctUsers,
    signEligibleUsers,
    classifiedMoodObservations:
      observations - (moods.find((row) => row.mood === 'unknown')?.count ?? 0),
    firstTimeWriters: product?.firstTimeWriters ?? 0,
    returningWriters: product?.returningWriters ?? 0,
    signupCohort: {
      signedUp: product?.signedUp ?? 0,
      onboarded: product?.onboarded ?? 0,
      firstCheckIn: product?.firstCheckIn ?? 0,
      medianHoursToFirstCheckIn: product?.medianHoursToFirstCheckIn ?? null,
    },
    moods,
    signs,
    moodBySign,
  }
}

export const explorationTrend = (
  aggregates: ExplorationAggregate[],
  start: Date,
  days: number,
): Models.AdminExplorationDay[] =>
  Array.from({ length: days }, (_, index) => {
    const date = new Date(start.getTime() + index * 86_400_000).toISOString().slice(0, 10)
    const rows = aggregates.filter((row) => row.date === date && row.period === 'current')
    const total = rows.find((row) => row.kind === 'day')
    const observations = total?.observations ?? 0
    return {
      date,
      observations,
      distinctUsers: total?.users ?? 0,
      moods: explorationMoodBuckets(
        rows.filter((row) => row.kind === 'day-mood'),
        observations,
      ),
    }
  })
