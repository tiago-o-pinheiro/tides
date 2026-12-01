import type { Models } from '@tides/models'

export const ENGAGEMENT_RANGES: readonly Models.AdminRange[] = [30, 90, 365]
export const DEFAULT_ENGAGEMENT_RANGE: Models.AdminRange = 90
export const ENGAGEMENT_RANGE_KEY = 'tides-admin.period.engagement'
