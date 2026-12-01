import type { Models } from '@tides/models'
import {
  AdminClientsRepository,
  UNKNOWN_CLIENT_PLATFORM,
  type AdminLatestBuildRow,
} from '../repositories/admin-clients.repository'
import { MS_PER_DAY } from './_admin-helpers'
import { ADMIN_CLIENT_ACTIVE_DAYS, compareSemverDesc, oldestPerPlatform } from './_admin-semver'
import { adminStat } from './_admin-stat'

const byPlatformThenNewest = (left: AdminLatestBuildRow, right: AdminLatestBuildRow): number =>
  left.platform.localeCompare(right.platform) || compareSemverDesc(left.appVersion, right.appVersion)

const sightedRow = (row: AdminLatestBuildRow): Models.AdminClientRow => ({
  platform: row.platform,
  appVersion: row.appVersion,
  users: adminStat(row.users),
  firstSeenAt: row.firstSeenAt.toISOString(),
  lastSeenAt: row.lastSeenAt.toISOString(),
})

const unknownRow = (users: number): Models.AdminClientRow => ({
  platform: UNKNOWN_CLIENT_PLATFORM,
  appVersion: null,
  users: adminStat(users),
  firstSeenAt: null,
  lastSeenAt: null,
})

export class GetClientsUseCase {
  private readonly repository = new AdminClientsRepository()

  execute = async (now: Date = new Date()): Promise<Models.AdminClients> => {
    const since = new Date(now.getTime() - ADMIN_CLIENT_ACTIVE_DAYS * MS_PER_DAY)
    const [latestBuilds, unsighted] = await Promise.all([
      this.repository.getLatestBuildUsers(since),
      this.repository.countUnsighted(since),
    ])

    const sightedRows = [...latestBuilds].sort(byPlatformThenNewest).map(sightedRow)
    const rows = [...sightedRows, unknownRow(unsighted)]

    return {
      asOf: now.toISOString(),
      windowDays: ADMIN_CLIENT_ACTIVE_DAYS,
      serverActive: rows.reduce((sum, row) => sum + row.users.value, 0),
      rows,
      oldestActive: oldestPerPlatform(latestBuilds).map((row) => ({
        platform: row.platform,
        appVersion: row.appVersion,
        users: adminStat(row.users),
      })),
    }
  }
}
