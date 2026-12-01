import { Prisma } from '@prisma/client'
import {
  getNatalHouseCusps,
  hasCompleteBirthData,
  parseBirthTime,
  type NatalChart,
} from '@tides/astro'

export type UserAstroProfile = {
  natalChart: Prisma.JsonValue | null
  birthDate: Date | null
  birthTime: string | null
  birthPlace: string | null
  birthPlaceLat: number | null
  birthPlaceLng: number | null
}

export const resolveNatalHouseCusps = (
  chart: NatalChart | null,
  user: UserAstroProfile,
): number[] | undefined => {
  if (
    !chart ||
    !chart.housesReliable ||
    !hasCompleteBirthData(user) ||
    user.birthDate === null ||
    user.birthPlaceLat === null ||
    user.birthPlaceLng === null
  ) {
    return undefined
  }
  const parsedTime = parseBirthTime(user.birthTime)
  if (!parsedTime) return undefined
  const cusps = getNatalHouseCusps({
    birthDate: user.birthDate,
    birthTime: parsedTime,
    birthLocation: { lat: user.birthPlaceLat, lng: user.birthPlaceLng },
  })
  return cusps ?? undefined
}
