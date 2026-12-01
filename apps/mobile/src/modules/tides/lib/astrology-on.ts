import { effectiveAstrologyEnabled } from '@tides/astro'

type AstrologyUser = Parameters<typeof effectiveAstrologyEnabled>[0]

export const astrologyOn = (
  user: AstrologyUser | null,
  platformCarriesAstrology: boolean,
): boolean => platformCarriesAstrology && user !== null && effectiveAstrologyEnabled(user)
