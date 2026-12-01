import { capitalizeFirst, formatCount, formatDay, relativeDay } from '../../core/format'
import type { DirectoryRow } from './directory'

export const lastCheckInText = (lastCheckInAt: string | null, now: Date): string =>
  lastCheckInAt === null ? 'None yet' : capitalizeFirst(relativeDay(lastCheckInAt, now))

export const lastSeenText = (lastActiveAt: string | null, now: Date): string =>
  lastActiveAt === null ? 'Not seen yet' : capitalizeFirst(relativeDay(lastActiveAt, now))

export const checkedInLine = (lastCheckInAt: string | null, now: Date): string =>
  lastCheckInAt === null ? 'No check-in yet' : `Checked in ${relativeDay(lastCheckInAt, now)}`

export const recentCheckInsLine = (entriesLast30d: number): string =>
  `${formatCount(entriesLast30d)} in 30 days`

export const joinedLine = (createdAt: string, now: Date): string =>
  `Joined ${formatDay(createdAt, now)}`

export const buildText = (row: DirectoryRow): string => row.build ?? 'Not reported'

export const rowsReportBuild = (rows: readonly DirectoryRow[]): boolean =>
  rows.some((row) => 'build' in row)
