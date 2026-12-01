export const withoutMoonSign = <T extends { moonSign?: string | null }>(entry: T): T => ({
  ...entry,
  moonSign: null,
})

export const withoutMoonSigns = <T extends { moonSign?: string | null }>(
  entries: readonly T[],
): T[] => entries.map(withoutMoonSign)

export const withoutNatalDisclosure = <
  T extends { astrologyEnabled: boolean; natalChart: Record<string, unknown> | null },
>(
  user: T,
): T => ({ ...user, astrologyEnabled: false, natalChart: null })

const ASTROLOGY_PROFILE_FIELDS = [
  'astrologyEnabled',
  'birthDate',
  'birthTime',
  'birthPlace',
  'birthPlaceLat',
  'birthPlaceLng',
] as const

export const withoutAstrologyProfileFields = <T extends object>(body: T): T => {
  const kept = { ...body } as Record<string, unknown>
  for (const field of ASTROLOGY_PROFILE_FIELDS) delete kept[field]
  return kept as unknown as T
}
