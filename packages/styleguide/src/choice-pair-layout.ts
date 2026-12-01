import { sizes } from './sizes'
import { spacing } from './spacing'
import { typography } from './typography'

export const CHOICE_PAIR_LINE_ALLOWANCE = 2
export const CHOICE_PAIR_GAP = spacing[3]
export const CHOICE_PAIR_PADDING_VERTICAL = spacing[2]

export const choicePairMeasure = (fontScale: number): number =>
  Math.max(
    sizes.button.height.hero,
    2 * CHOICE_PAIR_PADDING_VERTICAL +
      CHOICE_PAIR_LINE_ALLOWANCE *
        typography.action.lineHeight *
        Math.min(fontScale, sizes.button.labelFontScaleCeiling),
  )
