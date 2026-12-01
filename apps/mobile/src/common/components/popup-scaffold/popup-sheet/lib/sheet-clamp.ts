import { sizes } from '@tides/styleguide'

type SheetClampArgs = {
  windowHeight: number
  insetTop: number
}

export type SheetClamp = {
  minHeight: number
  maxHeight: number
}

export const sheetHardMax = (windowHeight: number, insetTop: number): number =>
  Math.min(
    windowHeight * sizes.sheet.hardMaxViewportFraction,
    windowHeight - (insetTop + sizes.sheet.topClearance),
  )

/**
 * The sheet's height follows its content: a floor, the ceiling, and nothing
 * in between. Stopping earlier than the ceiling would scroll prose that the
 * viewport still had room to hold.
 */
export const sheetClamp = ({
  windowHeight,
  insetTop,
}: SheetClampArgs): SheetClamp => ({
  minHeight: windowHeight * sizes.sheet.minViewportFraction,
  maxHeight: sheetHardMax(windowHeight, insetTop),
})
