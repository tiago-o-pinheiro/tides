import { type Models } from '@tides/models'
import { hasCompleteBirthData, parseBirthTime } from '@tides/astro'

export type NatalInputs = {
  birthDate: Date
  birthTime: { hour: number; minute: number }
  birthLocation: { lat: number; lng: number }
  birthLocationIsFallback: false
}

export const readNatalInputs = (
  user: Models.User | null,
): NatalInputs | null => {
  if (!user || !hasCompleteBirthData(user) || !user.birthDate) return null
  const parsed = new Date(`${user.birthDate}T00:00:00Z`)
  const birthTime = parseBirthTime(user.birthTime)
  if (
    Number.isNaN(parsed.getTime()) ||
    birthTime === null ||
    user.birthPlaceLat === null ||
    user.birthPlaceLng === null
  ) return null

  return {
    birthDate: parsed,
    birthTime,
    birthLocation: { lat: user.birthPlaceLat, lng: user.birthPlaceLng },
    birthLocationIsFallback: false,
  }
}

export const hasNatalInputs = (user: Models.User | null): boolean =>
  readNatalInputs(user) !== null
