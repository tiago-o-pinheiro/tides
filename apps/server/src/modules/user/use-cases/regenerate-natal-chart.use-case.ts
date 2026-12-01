import { Prisma } from '@prisma/client'
import {
  hasCompleteBirthData,
  getNatalChart,
  parseBirthTime,
  type GetNatalChartInput,
  type NatalChart,
} from '@tides/astro'
import { UserRepository } from '../../auth/repositories/user.repository'
import { InsightItemRepository } from '../../insights/repositories/insight-item.repository'

export type RegenerateNatalChartInput = {
  userId: string
  birthDate: Date | null
  birthTime: string | null
  birthPlace?: string | null
  birthPlaceLat: number | null
  birthPlaceLng: number | null
}

export class RegenerateNatalChartUseCase {
  private readonly userRepository = new UserRepository()
  private readonly insightItemRepository = new InsightItemRepository()

  execute = async (input: RegenerateNatalChartInput): Promise<NatalChart | null> => {
    const { userId, birthDate, birthTime, birthPlace, birthPlaceLat, birthPlaceLng } = input

    if (!hasCompleteBirthData(input)) {
      await this.userRepository.update({
        where: { id: userId },
        data: { natalChart: Prisma.DbNull },
      })
      await this.invalidateDailyCannedCache(userId)
      return null
    }

    const parsedTime = parseBirthTime(birthTime)
    if (birthDate === null || parsedTime === null || birthPlaceLat === null || birthPlaceLng === null) {
      return null
    }
    const chartInput: GetNatalChartInput = {
      birthDate,
      birthLocation: { lat: birthPlaceLat, lng: birthPlaceLng },
      birthTime: parsedTime,
    }

    const chart = getNatalChart(chartInput)

    await this.userRepository.update({
      where: { id: userId },
      data: {
        natalChart:
          chart === null
            ? Prisma.DbNull
            : (chart as unknown as Prisma.InputJsonValue),
      },
    })
    await this.invalidateDailyCannedCache(userId)

    return chart
  }

  private invalidateDailyCannedCache = async (userId: string): Promise<void> => {
    await this.insightItemRepository.deleteMany({
      where: {
        userId,
        cadence: 'daily',
        source: 'canned',
        moodEntryId: null,
      },
    })
  }
}
