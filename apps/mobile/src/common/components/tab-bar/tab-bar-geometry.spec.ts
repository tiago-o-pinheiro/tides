/**
 * The nav's geometry, from `.claude/design/arrival-and-nav-v3-2026-09-18.md` §7.6
 * and §9.2. The chip is gone, so the chip/dot/segment table is gone with it; what
 * replaces it is the derived-reserve contract — the row is kept off the home
 * indicator on every inset, and the veil grows by exactly the amount the row's
 * bottom pad grows, so the label's glyph band sits at the same depth into the veil
 * on every device. That last invariant is what R7's 0.60 contrast floor rests on:
 * if it breaks, the contrast claim silently becomes false and nothing else catches
 * it.
 */
import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import {
  ecoBottomReserve,
  layout,
  navBottomPad,
  navHeight,
  navVeilHeight,
  scrollBottomReserve,
  sizes,
  todayBottomReserve,
  typography,
} from '@tides/styleguide'
import { dictionaries, type SupportedLocale } from '@tides/translations'
import { createTextWidth } from '../../../modules/tides/lib/ttf-text-width'

vi.mock('react-native', () => ({
  StyleSheet: { create: (value: unknown) => value },
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))

const INSETS = [0, 16, 24, 34] as const

const BAND_BASE = layout.tabBar.barInset + layout.tabBar.barHeight + layout.tabBar.barGap

type NavCase = {
  insetBottom: number
  bottomPad: number
  veilHeight: number
  navHeight: number
  todayReserve: number
  scrollReserve: number
}

/** §7.6, device by device. */
const EXPECTED: Readonly<Record<number, NavCase>> = {
  0: { insetBottom: 0, bottomPad: 32, veilHeight: 150, navHeight: 88, todayReserve: 104, scrollReserve: 88 },
  16: { insetBottom: 16, bottomPad: 32, veilHeight: 150, navHeight: 88, todayReserve: 104, scrollReserve: 88 },
  24: { insetBottom: 24, bottomPad: 36, veilHeight: 154, navHeight: 92, todayReserve: 108, scrollReserve: 92 },
  34: { insetBottom: 34, bottomPad: 46, veilHeight: 164, navHeight: 102, todayReserve: 118, scrollReserve: 102 },
}

const navCase = (insetBottom: number): NavCase => ({
  insetBottom,
  bottomPad: navBottomPad(insetBottom),
  veilHeight: navVeilHeight(insetBottom),
  navHeight: navHeight(insetBottom),
  todayReserve: todayBottomReserve(insetBottom),
  scrollReserve: scrollBottomReserve(insetBottom),
})

describe('[nav geometry] the derived reserves', () => {
  it.each(INSETS)('Given insetBottom %i, should match the §7.6 table exactly', (insetBottom) => {
    expect(navCase(insetBottom)).toEqual(EXPECTED[insetBottom])
  })

  it('Given the iOS home-gesture strip, should never sit the row a flat 32dp off the screen edge', () => {
    expect(navBottomPad(34)).toBeGreaterThan(layout.tabBar.rowPaddingBottom)
    expect(navBottomPad(34)).toBe(34 + 12)
  })

  it('Given Today clears the nav and then breathes, should reserve exactly one clearance more than a scrolling screen', () => {
    for (const insetBottom of INSETS) {
      expect(todayBottomReserve(insetBottom) - scrollBottomReserve(insetBottom)).toBe(
        layout.tabBar.todayClearance,
      )
    }
  })
})

/**
 * R7's contrast derivation is device-independent only while the veil grows in
 * lockstep with the row's bottom pad. The invariant is that the row's top sits the
 * same distance below the veil's top on every inset — an absolute offset, not a
 * ratio: the veil and the pad grow by the same dp, so their *ratio* necessarily
 * drifts (§9.2 item 2 states it as a ratio; the ratio is 0.213 at inset 0 and
 * 0.280 at inset 34, and it is the offset that is constant and load-bearing).
 */
describe('[nav geometry] the label sits at the same depth into the veil on every device', () => {
  it('Given any inset, should hold the row the same distance below the veil top', () => {
    const offsets = INSETS.map(
      (insetBottom) =>
        Math.round((navVeilHeight(insetBottom) - navHeight(insetBottom)) * 100) / 100,
    )

    expect([...new Set(offsets)]).toEqual([62])
  })

  it('Given any inset, should place the glyph band at the same dp above the veil bottom', () => {
    const bandTops = INSETS.map(
      (insetBottom) =>
        navVeilHeight(insetBottom) -
        (navBottomPad(insetBottom) + BAND_BASE + typography.tabLabel.lineHeight),
    )

    expect([...new Set(bandTops)]).toEqual([89])
  })
})

/**
 * The veil's own alpha across the glyph band — the stack R7's 5.92:1 / 4.72:1
 * figures were measured through (§3.3). Since `app-screens-2026-10-20.md` §2.13
 * the veil is opaque canvas from half its height, so the band sits on alpha 1 at
 * every inset and at the label's font-scale cap; nothing passing under it reads.
 * R7 is derived at 0.86, so the 0.89 margin is asserted rather than assumed.
 */
describe('[nav geometry] the veil under the glyph band', () => {
  const STOPS = [0, 0.32, 0.45, 0.5] as const
  const ALPHAS = [0, 0.7, 0.95, 1] as const

  const veilAlphaAt = (fraction: number): number => {
    for (let index = 1; index < STOPS.length; index += 1) {
      const from = STOPS[index - 1]!
      const to = STOPS[index]!
      if (fraction <= to) {
        const span = (fraction - from) / (to - from)
        return ALPHAS[index - 1]! + span * (ALPHAS[index]! - ALPHAS[index - 1]!)
      }
    }
    return 1
  }

  const bandAlphas = (insetBottom: number): readonly [number, number] => {
    const height = navVeilHeight(insetBottom)
    const bandBottom = navBottomPad(insetBottom) + BAND_BASE
    const bandTop = bandBottom + typography.tabLabel.lineHeight
    return [
      veilAlphaAt((height - bandBottom) / height),
      veilAlphaAt((height - bandTop) / height),
    ]
  }

  const round3 = (value: number): number => Math.round(value * 1000) / 1000

  it('Given an iPhone 14 Pro, should sit the glyph band on opaque canvas', () => {
    expect(bandAlphas(34).map(round3)).toEqual([1, 1])
  })

  it('Given a gesture-navigation Pixel, should sit the glyph band on opaque canvas', () => {
    expect(bandAlphas(16).map(round3)).toEqual([1, 1])
  })

  it('Given the label at its font-scale cap, should still start the glyph band below the opaque half of the veil', () => {
    for (const insetBottom of INSETS) {
      const height = navVeilHeight(insetBottom)
      const cappedBandTop =
        navBottomPad(insetBottom) + BAND_BASE + layout.tabBar.labelLineHeightMax

      expect(veilAlphaAt((height - cappedBandTop) / height)).toBe(1)
    }
  })

  it('Given every modelled inset, should never thin the veil under the band past 0.89', () => {
    const thinnest = Math.min(...INSETS.flatMap((insetBottom) => [...bandAlphas(insetBottom)]))

    expect(thinnest).toBeGreaterThanOrEqual(0.89)
  })
})

describe('[nav geometry] the row', () => {
  it('Given the slot, should clear the 44dp touch floor at its own height with an 8dp gap between neighbours', () => {
    expect(layout.tabBar.targetHeight).toBeGreaterThanOrEqual(sizes.touchTarget.comfortable)
    expect(layout.tabBar.slotMinWidth).toBeGreaterThanOrEqual(sizes.touchTarget.min)
    expect(layout.tabBar.gap).toBe(8)
  })

  it('Given the label line height is capped, should make the nav reserve a constant rather than a font-scale measurement', () => {
    expect(layout.tabBar.labelLineHeightMax).toBeCloseTo(
      typography.tabLabel.lineHeight * sizes.tabBar.labelFontScaleCeiling,
      6,
    )
    expect(layout.tabBar.labelLineHeightMax).toBe(26)
  })

  it('Given the capped label, bar and gap, should fit inside the 48dp target with room to spare', () => {
    expect(BAND_BASE + layout.tabBar.labelLineHeightMax).toBe(35)
    expect(BAND_BASE + layout.tabBar.labelLineHeightMax).toBeLessThanOrEqual(layout.tabBar.targetHeight)
  })

  it('Given the bar is the second state channel, should be 24x3 and sit 2dp above the target bottom', () => {
    expect(layout.tabBar.barWidth).toBe(24)
    expect(layout.tabBar.barHeight).toBe(3)
    expect(layout.tabBar.barInset).toBe(2)
  })
})

/**
 * All three words render at once, all three in DM Sans Medium — the selected state
 * no longer swaps weight, so the "which one is bold" loop collapses to one case.
 * `BASELINE_OVERAGE_DP` is a ratchet in the house style: it records what already
 * measures over the 320dp reference. It is empty, which is the new geometry's
 * doing — the chip's own padding and the bold weight are both gone.
 */
describe('[nav geometry] the full row against a 320dp floor (ratchet, not a tolerance)', () => {
  const require_ = createRequire(import.meta.url)
  const labelWidth = createTextWidth(
    require_.resolve('@expo-google-fonts/dm-sans/DMSans_700Bold.ttf'),
  )
  const CEILING_FONT_SIZE = typography.tabLabelActive.fontSize * sizes.tabBar.labelFontScaleCeiling
  const REFERENCE_WIDTH_DP = 320
  const LOCALES: readonly SupportedLocale[] = ['en', 'es', 'pt-br'] as const
  const NAV_KEYS = ['nav.today', 'nav.journey', 'nav.notice'] as const

  const rowWidth = (locale: SupportedLocale): number =>
    2 * layout.tabBar.rowPaddingHorizontal +
    NAV_KEYS.reduce(
      (total, key) =>
        total +
        Math.max(
          layout.tabBar.slotMinWidth,
          labelWidth(dictionaries[locale][key], CEILING_FONT_SIZE) +
            2 * layout.tabBar.slotPaddingHorizontal,
        ),
      0,
    ) +
    (NAV_KEYS.length - 1) * layout.tabBar.gap

  const BASELINE_OVERAGE_DP: Readonly<Partial<Record<SupportedLocale, number>>> = {}

  it.each(LOCALES)('Given %s, should not exceed its recorded overage past the 320dp floor', (locale) => {
    const overage = Math.max(0, rowWidth(locale) - REFERENCE_WIDTH_DP)

    expect(overage).toBeLessThanOrEqual(BASELINE_OVERAGE_DP[locale] ?? 0)
  })

  it('Given the weight swap and the chip padding are both gone, should clear the floor in every locale', () => {
    expect(Object.keys(BASELINE_OVERAGE_DP)).toEqual([])
    for (const locale of LOCALES) {
      expect(rowWidth(locale)).toBeLessThanOrEqual(REFERENCE_WIDTH_DP)
    }
  })

  it('Given English is the widest row, should keep its measured slack on record', () => {
    expect(Math.round(rowWidth('en') * 100) / 100).toBe(304.26)
  })
})

describe('[ecoBottomReserve]', () => {
  it('Given an inset, should clear the full veil plus twelve in every scheme with one argument', () => {
    expect(ecoBottomReserve.length).toBe(1)
    expect(ecoBottomReserve(34)).toBe(navVeilHeight(34) + 12)
  })
})
