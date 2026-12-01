import { Prisma } from '@prisma/client'
import { prisma } from '../../../services/db/prisma'

export type UserLocationCellRow = {
  latCell: number
  lngCell: number
  userCount: number
  locatedUserTotal: number
}

export type UserLocationCensus = {
  cells: UserLocationCellRow[]
  locatedUserTotal: number
}

export class UserLocationCellRepository {
  // One pass: the window aggregates run before LIMIT, so the population total
  // that the coverage floor is measured against comes back with the sampled
  // cells rather than in a second query. That single WHERE is also the whole
  // of the Art. 21(1) objection: because the window sums the same filtered
  // groups, an excluded user leaves the cell tallies and the coverage
  // denominator together, not one without the other.
  getLocationCensus = async (
    cellDegrees: number,
    maxCells: number,
  ): Promise<UserLocationCensus> => {
    const rows = await prisma.$queryRaw<UserLocationCellRow[]>(Prisma.sql`
      SELECT
        floor(u."locationLat" / ${cellDegrees})::int AS "latCell",
        floor(u."locationLng" / ${cellDegrees})::int AS "lngCell",
        COUNT(*)::int AS "userCount",
        (SUM(COUNT(*)) OVER ())::int AS "locatedUserTotal"
      FROM "User" u
      WHERE u."locationLat" IS NOT NULL
        AND u."locationLng" IS NOT NULL
        AND u."roomSkyExcluded" IS NOT TRUE
      GROUP BY 1, 2
      ORDER BY "userCount" DESC, "latCell" ASC, "lngCell" ASC
      LIMIT ${maxCells}
    `)
    const cells = rows ?? []
    return { cells, locatedUserTotal: cells[0]?.locatedUserTotal ?? 0 }
  }
}
