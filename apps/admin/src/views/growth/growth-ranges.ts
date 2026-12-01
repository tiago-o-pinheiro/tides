import type { Models } from '@tides/models'

export const GROWTH_RANGES: readonly Models.AdminRange[] = [7, 30, 90, 365]
export const DEFAULT_GROWTH_RANGE: Models.AdminRange = 30
export const GROWTH_RANGE_KEY = 'tides-admin.period.growth'
