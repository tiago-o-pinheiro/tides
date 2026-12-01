import { describe, expect, it, vi } from 'vitest'
import type { ViewStyle } from 'react-native'
import { colors, shareCard } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import {
  contrastOfInkOverComposite,
  hexToRgb,
  relativeLuminanceOf,
  sourceOverComposite,
} from '../../lib/srgb-contrast'
import { styles } from './styles'

vi.mock('react-native', async () => (await import('./share-canvas-mocks')).reactNativeMock())
vi.mock(
  'react-native-reanimated',
  async () => (await import('./share-canvas-mocks')).reanimatedMock(),
)

const COLOPHON_HEIGHT =
  shareCard.rule.height +
  shareCard.gap.ruleToFooterNote +
  shareCard.type.footerNote.leading +
  shareCard.gap.footerNoteToFoot +
  shareCard.type.wordmark.glyph

const plateRgb = hexToRgb(colors.atmosphere.night.b)
const plateTopRgb = hexToRgb(colors.atmosphere.night.a)
const creamRgb = hexToRgb(colors.text.primary)

const contrastAtCeiling = (ceiling: number, inkAlpha: number): number =>
  contrastOfInkOverComposite(plateTopRgb, creamRgb, ceiling, inkAlpha)

describe('[share card region budgets] revision 2 §R2.0', () => {
  const { deepField, horizon, regions } = shareCard

  it('Given the three regions, the ceilings should rise as the ink recedes, and the brightest sky should still be darker than the words', () => {
    expect(regions.colophon.maxCompositeCreamAlpha).toBeLessThanOrEqual(
      regions.reading.maxCompositeCreamAlpha,
    )
    expect(regions.reading.maxCompositeCreamAlpha).toBeLessThanOrEqual(
      regions.frame.maxCompositeCreamAlpha,
    )
    expect(regions.frame.maxCompositeCreamAlpha).toBeLessThan(shareCard.ink.body)
  })

  it.each([
    ['title', shareCard.ink.title],
    ['body', shareCard.ink.body],
    ['eyebrow', shareCard.ink.eyebrow],
  ])('Given the reading ceiling, the "%s" ink should still clear 4.5:1', (_ink, inkAlpha) => {
    expect(
      contrastAtCeiling(regions.reading.maxCompositeCreamAlpha, inkAlpha),
    ).toBeGreaterThanOrEqual(4.5)
  })

  it.each([
    ['footerNote', shareCard.ink.footerNote],
    ['wordmark', shareCard.ink.wordmark],
    ['url', shareCard.ink.url],
  ])('Given the colophon ceiling, the "%s" ink should still clear 4.5:1', (_ink, inkAlpha) => {
    expect(
      contrastAtCeiling(regions.colophon.maxCompositeCreamAlpha, inkAlpha),
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('Given the warm horizon at full alpha, the bottom of the card should never be brighter than the top of the card already is', () => {
    const horizonRgb = sourceOverComposite(
      plateRgb,
      hexToRgb(colors.atmosphere.evening.a),
      horizon.alpha,
    )

    expect(relativeLuminanceOf(horizonRgb)).toBeLessThanOrEqual(relativeLuminanceOf(plateTopRgb))
  })

  it.each(deepField.stars.map((star, index) => [index, star] as const))(
    'Given deep-field star %i, its whole disc should lie outside the rect the reading can occupy',
    (_index, star) => {
      const cx = star.x * shareCard.size.width
      const cy = star.y * shareCard.size.height
      const outsideVertically =
        cy + star.r <= shareCard.band.top || cy - star.r >= shareCard.band.bottom
      const outsideHorizontally =
        cx + star.r <= shareCard.spine || cx - star.r >= shareCard.size.width - shareCard.spine

      expect(outsideVertically || outsideHorizontally).toBe(true)
    },
  )

  it('Given the eyebrow and the domain, should no longer read the sub-4.5:1 tertiary ink they shipped with', () => {
    expect(styles.eyebrow.color).not.toBe(colors.text.tertiary)
    expect(styles.url.color).not.toBe(colors.text.tertiary)
    expect(styles.eyebrow.color).toBe(alpha(colors.text.primary, shareCard.ink.eyebrow))
    expect(styles.url.color).toBe(alpha(colors.text.primary, shareCard.ink.url))
  })
})

const wellStyle: ViewStyle = styles.well

const worstBlockHeight = (type: {
  steps: readonly number[]
  leadingRatio: number
  targetLines: number
  maxLines: number
}): number =>
  Math.max(
    type.targetLines * Math.round(type.steps[0]! * type.leadingRatio),
    type.maxLines * Math.round(type.steps[type.steps.length - 1]! * type.leadingRatio),
  )

describe('[share card band budget] revision 2 §R2.2 — the shipped card needed 1000 of a 978 well and clipped 22px under overflow:hidden', () => {
  it('Given the worst reachable title and body, the well should be able to hold them without the band clipping', () => {
    const fixed =
      shareCard.type.eyebrow.leading +
      shareCard.gap.eyebrowToTitle +
      shareCard.gap.minSilence +
      COLOPHON_HEIGHT
    const wellHeight = shareCard.band.bottom - shareCard.band.top - fixed
    const wellPadding = typeof wellStyle.paddingBottom === 'number' ? wellStyle.paddingBottom : 0
    const content =
      worstBlockHeight(shareCard.type.title) +
      shareCard.gap.titleToBody +
      worstBlockHeight(shareCard.type.body) +
      wellPadding

    expect(content).toBeLessThanOrEqual(wellHeight)
  })

  it('Given the optical rise, should be a transform that costs no layout rather than padding that silently re-enters the budget', () => {
    expect(wellStyle.paddingBottom).toBeUndefined()
    expect(styles.wellContent.transform).toContainEqual({
      translateY: -shareCard.gap.opticalRise,
    })
  })

  it('Given the body is running prose, its leading should meet the editorial floor the budget could not previously carry', () => {
    expect(shareCard.type.body.leadingRatio).toBeGreaterThanOrEqual(1.5)
  })

  it('Given the title is designed to set two lines, its target should be distinct from the hard ceiling the ladder never plans for', () => {
    expect(shareCard.type.title.targetLines).toBeLessThan(shareCard.type.title.maxLines)
  })

  it('Given the headpiece and the tailpiece, both rules should carry one treatment', () => {
    expect(styles.eyebrowRule.height).toBe(shareCard.rule.height)
    expect(styles.footerRule.height).toBe(shareCard.rule.height)
    expect(styles.eyebrowRule.backgroundColor).toBe(colors.material.hairlineCream)
    expect(styles.footerRule.backgroundColor).toBe(colors.material.hairlineCream)
  })
})

describe('[share card with art] M1 — words sit on the dissolved part of the picture, the mark above the Stories reply bar', () => {
  const { withArt } = shareCard
  const fadeStart = withArt.artHeight * (1 - withArt.artFadeShare)
  const threeQuarterFade = fadeStart + 0.75 * withArt.artHeight * withArt.artFadeShare

  it('Given the art variant, the band should start where at least 75 percent of the fade is done', () => {
    expect(withArt.band.top).toBeGreaterThanOrEqual(threeQuarterFade)
  })

  it('Given the worst reachable title and body over the art, the well should hold them', () => {
    const fixed =
      shareCard.type.eyebrow.leading + withArt.eyebrowToTitle + withArt.minSilence + COLOPHON_HEIGHT
    const wellHeight = withArt.band.bottom - withArt.band.top - fixed
    const content =
      worstBlockHeight(shareCard.type.title) +
      shareCard.gap.titleToBody +
      worstBlockHeight({ ...shareCard.type.body, ...withArt.body })

    expect(content).toBeLessThanOrEqual(wellHeight)
  })

  it.each([
    ['without art', shareCard.band.bottom],
    ['with art', withArt.band.bottom],
  ])('Given the card %s, the band should end above the Stories reply bar', (_variant, bottom) => {
    expect(bottom).toBeLessThanOrEqual(shareCard.size.height - shareCard.storiesSafeBottom)
  })

  it('Given the card without art, the band should keep its shipped geometry', () => {
    expect(shareCard.band).toEqual({ top: 300, bottom: 1620 })
    expect(shareCard.gap.eyebrowToTitle).toBe(64)
    expect(shareCard.gap.minSilence).toBe(96)
  })
})
