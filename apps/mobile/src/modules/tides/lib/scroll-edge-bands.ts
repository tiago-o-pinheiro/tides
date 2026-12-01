import { sizes } from '@tides/styleguide'

export type ScrollEdgeBand = { fadeStart: number; fadeEnd: number }

export const statusBarEdgeBand = (insetTop: number): ScrollEdgeBand => ({
  fadeStart: insetTop - sizes.scrollEdgeMask.statusBarOverlap,
  fadeEnd: insetTop + sizes.scrollEdgeMask.statusBarBand,
})

export const coverBarZone = (insetTop: number): number => insetTop + sizes.touchTarget.min

export const coverChromeGeometry = (insetTop: number, coverHeight: number) =>
  ({
    flipAt: Math.max(0, coverHeight - coverBarZone(insetTop) - sizes.touchTarget.min),
    restUntil: Math.max(0, coverHeight - (insetTop + sizes.scrollEdgeMask.statusBarBand)),
  }) as const
