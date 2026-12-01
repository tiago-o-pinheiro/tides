import type { Models } from '@tides/models'
import { capitalizeFirst, numberWord } from '../../core/format'
import { newestFirst } from '../../core/semver'
import type { Tone } from '../../tones'

export const NOT_REPORTED = 'not-reported'

export interface BuildRow {
  key: string
  version: string | null
  ios: number
  android: number
  unknownPlatform: number
  people: number
  firstSeenAt: string | null
  lastSeenAt: string | null
  behind: number | null
  tone: Tone
}

const BUILD_TONES: readonly Tone[] = ['data-1', 'bar-2', 'bar-1']
const NOT_REPORTED_TONE: Tone = 'data-5'

const earliest = (values: ReadonlyArray<string | null>): string | null =>
  values.filter((value): value is string => value !== null).sort()[0] ?? null

const latest = (values: ReadonlyArray<string | null>): string | null =>
  values.filter((value): value is string => value !== null).sort().at(-1) ?? null

const rowFor = (
  key: string,
  version: string | null,
  rows: readonly Models.AdminClientRow[],
  behind: number | null,
  tone: Tone,
): BuildRow => {
  const count = (platform: string) =>
    rows.filter((row) => row.platform === platform).reduce((sum, row) => sum + row.users.value, 0)
  const people = rows.reduce((sum, row) => sum + row.users.value, 0)
  return {
    key,
    version,
    ios: count('ios'),
    android: count('android'),
    unknownPlatform: people - count('ios') - count('android'),
    people,
    firstSeenAt: earliest(rows.map((row) => row.firstSeenAt)),
    lastSeenAt: latest(rows.map((row) => row.lastSeenAt)),
    behind,
    tone,
  }
}

export const buildRows = (clients: Models.AdminClients): BuildRow[] => {
  const versions = newestFirst(
    clients.rows.flatMap((row) => (row.appVersion === null ? [] : [row.appVersion])),
  )
  return [
    ...versions.map((version, index) =>
      rowFor(
        version,
        version,
        clients.rows.filter((row) => row.appVersion === version),
        index,
        BUILD_TONES[Math.min(index, BUILD_TONES.length - 1)] ?? 'data-1',
      ),
    ),
    rowFor(NOT_REPORTED, null, clients.rows.filter((row) => row.appVersion === null), null, NOT_REPORTED_TONE),
  ]
}

export const platformCount = (clients: Models.AdminClients, platform: string): number =>
  clients.rows.filter((row) => row.platform === platform).reduce((sum, row) => sum + row.users.value, 0)

export const behindText = (behind: number): string => {
  if (behind === 0) return 'Newest'
  return `${capitalizeFirst(numberWord(behind))} ${behind === 1 ? 'release' : 'releases'} back`
}
