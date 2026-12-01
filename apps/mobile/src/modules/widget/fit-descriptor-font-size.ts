import { widget } from '@tides/styleguide'
import { cormorantItalicWidthDp } from './cormorant-italic-advances'

export const descriptorWidthDp = cormorantItalicWidthDp

export const descriptorAvailableWidthDp = (widgetWidth: number): number =>
  widgetWidth - 2 * widget.today.descriptorGutter

/**
 * The library compiles `adjustsFontSizeToFit` to
 * `setAutoSizeTextTypeUniformWithConfiguration(1, round(fontSize), 1, unit)` —
 * a hardcoded 1sp minimum that would shrink the word to illegibility instead
 * of holding the floor. The size is therefore fitted here and passed as a
 * fixed `fontSize`; below the floor the word keeps the floor and the
 * TextWidget's own ellipsis is the last resort.
 */
export const fitDescriptorFontSize = (text: string, availableDp: number): number => {
  const { maxFontSize, minFontSize } = widget.today.descriptorType
  const widthAtMax = descriptorWidthDp(text, maxFontSize)
  if (widthAtMax <= availableDp || widthAtMax === 0) return maxFontSize
  const fitted = (availableDp / widthAtMax) * maxFontSize
  return Math.max(minFontSize, Math.min(maxFontSize, fitted))
}
