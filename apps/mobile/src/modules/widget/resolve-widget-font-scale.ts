import { widget } from '@tides/styleguide'

/**
 * The whisper is drawn with `allowFontScaling={false}` and a fitted size, so the
 * OS text-size setting reaches it only through here. Clamped, because past the
 * ceiling the line budget can no longer hold a sentence at any measure.
 */
export const clampWidgetFontScale = (rawFontScale: number): number =>
  Math.min(rawFontScale, widget.fontScaleCeiling)
