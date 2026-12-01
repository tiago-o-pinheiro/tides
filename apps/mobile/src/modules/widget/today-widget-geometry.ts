import { widget } from '@tides/styleguide'
import { descriptorAvailableWidthDp } from './fit-descriptor-font-size'
import { TODAY_ORB_CANVAS_SIZE } from './svg/build-today-orb-svg'

export type TodayWidgetGeometry = {
  orbCanvasSize: number
  orbCanvasLeft: number
  orbCanvasTop: number
  orbCentreX: number
  orbCentreY: number
  descriptorTop: number
  descriptorHeight: number
  descriptorGutter: number
  descriptorAvailableWidth: number
}

/**
 * `null` means the cell's size is unknown, not that it is small:
 * `RNWidgetUtil.getWidgetSizeInDp` reads `getAppWidgetOptions(...).getInt(key, 0)`
 * and so reports 0 for an options bundle the launcher has not written yet. Every
 * value here is derived from those two numbers, so at 0 the orb lands off the
 * top-left corner and the descriptor is painted above the plate. The caller
 * renders the empty plate instead — the same rule `fitWhisperType` holds for the
 * whisper.
 */
export const resolveTodayWidgetGeometry = (
  width: number,
  height: number,
): TodayWidgetGeometry | null => {
  if (width <= 0 || height <= 0) return null

  const { padding, centre, descriptorGutter, descriptorType } = widget.today
  const paddedWidth = width - 2 * padding
  const paddedHeight = height - 2 * padding
  const orbCentreX = padding + centre.xPct * paddedWidth
  const orbCentreY = padding + centre.yPct * paddedHeight

  return {
    orbCanvasSize: TODAY_ORB_CANVAS_SIZE,
    orbCanvasLeft: orbCentreX - TODAY_ORB_CANVAS_SIZE / 2,
    orbCanvasTop: orbCentreY - TODAY_ORB_CANVAS_SIZE / 2,
    orbCentreX,
    orbCentreY,
    descriptorTop: height - padding - descriptorType.lineHeight,
    descriptorHeight: descriptorType.lineHeight,
    descriptorGutter,
    descriptorAvailableWidth: descriptorAvailableWidthDp(width),
  }
}
