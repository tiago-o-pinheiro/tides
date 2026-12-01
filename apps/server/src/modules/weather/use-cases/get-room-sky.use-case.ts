import type { FastifyBaseLogger } from 'fastify'
import { type Models } from '@tides/models'
import { getCachedWeatherSnapshot } from '../../../services/weather/weather-cache'
import { readThroughRoomSky } from '../../../services/weather/room-sky-cache'
import {
  CELL_DEGREES,
  MIN_COVERAGE,
  MIN_DISTINCT_CELLS,
  MIN_LOCATED_USERS,
  SAMPLE_CELLS_MAX,
} from '../../../services/weather/room-sky.config'
import { UserLocationCellRepository } from '../repositories/user-location-cell.repository'
import { roomSkyCellCentre, roomSkyCellCondition } from './_room-sky-grid'
import { summariseRoomSky, type RoomSkyCellReading } from './_summarise-room-sky'

export class GetRoomSkyUseCase {
  private readonly userLocationCellRepository = new UserLocationCellRepository()

  execute = async (log?: FastifyBaseLogger): Promise<Models.RoomSky | null> =>
    readThroughRoomSky((bucketKey) => this.summariseRoom(bucketKey, log))

  private summariseRoom = async (
    computedAt: string,
    log?: FastifyBaseLogger,
  ): Promise<Models.RoomSky | null> => {
    const { cells, locatedUserTotal } = await this.userLocationCellRepository.getLocationCensus(
      CELL_DEGREES,
      SAMPLE_CELLS_MAX,
    )

    // Every floor that can be decided from the census alone is decided before a
    // single upstream call is spent. `summariseRoomSky` re-applies all of them
    // to the population the readings actually describe.
    if (locatedUserTotal < MIN_LOCATED_USERS) return null
    if (cells.length < MIN_DISTINCT_CELLS) return null
    const sampledPopulation = cells.reduce((sum, cell) => sum + cell.userCount, 0)
    if (sampledPopulation / locatedUserTotal < MIN_COVERAGE) return null

    const snapshots = await Promise.all(
      cells.map((cell) => {
        const centre = roomSkyCellCentre(cell)
        return getCachedWeatherSnapshot(centre.lat, centre.lng, log)
      }),
    )

    const readings = cells.reduce<RoomSkyCellReading[]>((answered, cell, index) => {
      const snapshot = snapshots[index]
      if (snapshot === null || snapshot === undefined) return answered
      const condition = roomSkyCellCondition(snapshot.weatherCode, snapshot.cloudCoverPct)
      if (condition === null) return answered
      answered.push({ userCount: cell.userCount, condition })
      return answered
    }, [])

    return summariseRoomSky({ readings, locatedUserTotal, computedAt })
  }
}
