import { sizes, spacing, typography } from '@tides/styleguide'

export const POPUP_READING_MIN =
  typography.voice.lineHeight * sizes.text.modalReadingMinLines

export const POPUP_CLOSE_BLOCK =
  spacing[6] + typography.action.lineHeight + spacing[6]

const isCompactViewport = (viewportHeight: number): boolean =>
  viewportHeight < sizes.modal.compactViewportHeight

export const popupGapUnit = (viewportHeight: number): number =>
  isCompactViewport(viewportHeight) ? spacing[4] : spacing[6]

export const popupTopPad = (viewportHeight: number): number =>
  isCompactViewport(viewportHeight) ? spacing[5] : spacing[8]

export const popupTitleGap = (viewportHeight: number): number =>
  isCompactViewport(viewportHeight) ? spacing[6] : spacing[9]

export const popupTitleBind = (viewportHeight: number): number =>
  isCompactViewport(viewportHeight) ? spacing[2] : spacing[3]

export const popupTitleBlock = (viewportHeight: number): number =>
  popupTitleGap(viewportHeight) +
  typography.title3.lineHeight * sizes.text.modalTitleLines

export const popupOrbSize = (
  viewportHeight: number,
  identityEstimate: number,
): number => {
  const ideal = viewportHeight * sizes.orb.modalViewportFraction
  const fit =
    (viewportHeight -
      popupTopPad(viewportHeight) -
      identityEstimate -
      POPUP_CLOSE_BLOCK -
      POPUP_READING_MIN -
      spacing[4]) /
    sizes.orb.modalBlockFactor
  return Math.min(
    sizes.orb.modalMax,
    Math.max(sizes.orb.modalMin, Math.min(ideal, fit)),
  )
}
