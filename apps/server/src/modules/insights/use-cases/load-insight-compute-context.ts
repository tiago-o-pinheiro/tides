import type { TransitSnapshot } from '@tides/astro'
import { getCachedTransitSnapshot } from '../../../services/astro-cache/sky-cache'
import { PREMIUM_SELECT } from '../../../services/tides-plus/effective-premium'
import { UserRepository } from '../../auth/repositories/user.repository'
import { signSignatureOf } from './insight-sky-math'
import { localCivilDayKey, localStartOfDay } from './insight-date-math'
import { normalizeLocale, type SupportedLocale } from './insight-locale'
import type { UserAstroProfile } from './resolve-natal-house-cusps'

export type LoadedInsightComputeContext = {
  user: UserAstroProfile & {
    language: string
    isPremium: boolean
    trialEndsAt: Date | null
    foundingMember: boolean
    locationLat: number | null
    locationLng: number | null
    astrologyEnabled: boolean
  }
  locale: SupportedLocale
  realNow: Date
  civilDayStart: Date
  civilDayKey: string
  skyLatProvided: boolean
  skyLat: number
  skyLng: number
  sky: TransitSnapshot
  currentSignSig: string
}

export const loadInsightComputeContext = async (
  userRepository: UserRepository,
  userId: string,
  requestedLocale: string | undefined,
  clientTimeZone?: string | undefined,
): Promise<LoadedInsightComputeContext | null> => {
  const user = await userRepository.getUnique({
    where: { id: userId },
    select: {
      language: true,
      natalChart: true,
      birthDate: true,
      birthTime: true,
      birthPlace: true,
      birthPlaceLat: true,
      birthPlaceLng: true,
      locationLat: true,
      locationLng: true,
      astrologyEnabled: true,
      ...PREMIUM_SELECT,
    },
  })
  if (!user) return null

  const locale = normalizeLocale(requestedLocale ?? user.language)

  const realNow = new Date()
  const civilDayStart = localStartOfDay(
    realNow,
    user.locationLat ?? null,
    user.locationLng ?? null,
    clientTimeZone,
  )
  const civilDayKey = localCivilDayKey(
    realNow,
    user.locationLat ?? null,
    user.locationLng ?? null,
    clientTimeZone,
  )

  const skyLatProvided =
    typeof user.locationLat === 'number' || typeof user.birthPlaceLat === 'number'
  const skyLat = user.locationLat ?? user.birthPlaceLat ?? 0
  const skyLng = user.locationLng ?? user.birthPlaceLng ?? 0

  const sky = getCachedTransitSnapshot(realNow)
  if (!sky) return null
  const currentSignSig = signSignatureOf(sky)

  return {
    user,
    locale,
    realNow,
    civilDayStart,
    civilDayKey,
    skyLatProvided,
    skyLat,
    skyLng,
    sky,
    currentSignSig,
  }
}
