export const RETENTION_WEEKS = [12, 26] as const
export type RetentionWeeks = (typeof RETENTION_WEEKS)[number]
export const DEFAULT_RETENTION_WEEKS: RetentionWeeks = 12
export const RETENTION_WEEKS_KEY = 'tides-admin.period.retention'

export const RETENTION_WEEK_OPTIONS = RETENTION_WEEKS.map((weeks) => ({
  value: weeks,
  label: `${weeks} weeks`,
}))
