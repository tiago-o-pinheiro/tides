import { renderedLineHeight, sizes, spacing, typography, type LineHeightPlatform } from '@tides/styleguide'
import { GLOW_SIZE_MUL } from '../../../../../common/components'
import { CHROME_TOP, FACE_TEXT_FONT_SCALE_CEILING } from '../sheet-layout'

export type IdentityMode = 'orb' | 'orb-compact' | 'word' | 'none'

const { orb, orbCompact, orbLift, identityGap } = sizes.entryFace

const wordOffsetBelowBoxTop = (orbSize: number): number =>
  orbSize * GLOW_SIZE_MUL - orbSize / 2 + identityGap

export const IDENTITY_TOP = CHROME_TOP - orbLift

export const identitySpacer = (mode: IdentityMode, wordLineHeight: number): number => {
  if (mode === 'orb') return wordOffsetBelowBoxTop(orb) - orbLift + wordLineHeight
  if (mode === 'orb-compact') return wordOffsetBelowBoxTop(orbCompact) - orbLift + wordLineHeight
  if (mode === 'word') return spacing[2] + wordLineHeight
  return 0
}

export const ORB_COMPACT_SCALE = orbCompact / orb
export const ORB_COMPACT_SHIFT = (orbCompact - orb) * (GLOW_SIZE_MUL / 2)
export const CAPTION_COMPACT_SHIFT = wordOffsetBelowBoxTop(orbCompact) - wordOffsetBelowBoxTop(orb)
export const CAPTION_WORD_ONLY_SHIFT = CHROME_TOP + spacing[2] - (IDENTITY_TOP + wordOffsetBelowBoxTop(orb))

export const identityWordLineHeight = (platform: LineHeightPlatform, fontScale: number): number =>
  renderedLineHeight(typography.dayMoodWord.lineHeight, platform, fontScale, FACE_TEXT_FONT_SCALE_CEILING)

export const kindGlyphSize = (fontScale: number): number =>
  Math.round(sizes.glyph.kind * Math.min(fontScale, sizes.button.labelFontScaleCeiling))
