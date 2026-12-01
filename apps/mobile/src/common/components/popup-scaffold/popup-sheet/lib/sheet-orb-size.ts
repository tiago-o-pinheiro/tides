import { sizes, spacing, typography } from '@tides/styleguide'
import { popupOrbSize } from '../../lib/popup-orb-size'

export const SHEET_TITLE_GAP = spacing[5]
export const SHEET_TITLE_BIND = spacing[3]
export const SHEET_IDENTITY_GAP = spacing[3]

const SHEET_TITLE_BLOCK =
  SHEET_TITLE_GAP +
  typography.title3.lineHeight * sizes.text.modalTitleLines

export const sheetOrbSize = (
  sheetCeiling: number,
  identityEstimate: number,
  hasTitle: boolean,
): number =>
  popupOrbSize(
    sheetCeiling,
    identityEstimate + (hasTitle ? SHEET_TITLE_BLOCK : 0),
  )
