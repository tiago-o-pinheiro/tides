import { AdminStatsRepository } from '../repositories/admin-stats.repository'
import { type AdminMood } from '../schemas/admin.schema'
import { canonicalMoodLabel, MS_PER_DAY, round1 } from './_admin-helpers'

const HISTOGRAM_MIN = 1
const HISTOGRAM_MAX = 5
const TOP_DESCRIPTORS = 15
const TREND_DAYS = 14

export class GetMoodUseCase {
  private readonly statsRepository = new AdminStatsRepository()

  execute = async (): Promise<AdminMood> => {
    const trendCutoff = new Date(Date.now() - TREND_DAYS * MS_PER_DAY)

    const [average, histogramRows, descriptorRows, trendRows] = await Promise.all([
      this.statsRepository.getIntensityAverage(),
      this.statsRepository.getIntensityHistogram(HISTOGRAM_MIN, HISTOGRAM_MAX),
      this.statsRepository.getDescriptorCounts(),
      this.statsRepository.getIntensityTrend(trendCutoff),
    ])

    const avgIntensity = average === null ? 0 : round1(average)

    const countsByIntensity = new Map(
      histogramRows.map((row) => [row.intensity, row.count]),
    )
    const histogram: Array<{ intensity: number; count: number }> = []
    for (let bucket = HISTOGRAM_MIN; bucket <= HISTOGRAM_MAX; bucket += 1) {
      histogram.push({ intensity: bucket, count: countsByIntensity.get(bucket) ?? 0 })
    }

    const descriptorCounts = new Map<string, number>()
    for (const row of descriptorRows) {
      const label = canonicalMoodLabel(row.descriptor)
      descriptorCounts.set(label, (descriptorCounts.get(label) ?? 0) + row.count)
    }
    const topDescriptors = Array.from(descriptorCounts.entries())
      .map(([descriptor, count]) => ({ descriptor, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, TOP_DESCRIPTORS)

    const trend14d = trendRows.map((row) => ({
      date: row.date,
      avgIntensity: round1(row.avgIntensity),
      count: row.count,
    }))

    return { avgIntensity, histogram, topDescriptors, trend14d }
  }
}
