import type { Models } from '@tides/models'

export const AI_RANGES: readonly Models.AdminRange[] = [7, 30, 90, 365]
export const DEFAULT_AI_RANGE: Models.AdminRange = 30
export const AI_RANGE_KEY = 'tides-admin.period.ai'
export const PROJECTION_RANGE: Models.AdminRange = 30

const LONGEST_MONTH_IN_A_30_DAY_WINDOW = 30

export const monthCoverRange = (now: Date): Models.AdminRange =>
  now.getUTCDate() <= LONGEST_MONTH_IN_A_30_DAY_WINDOW ? 30 : 90
