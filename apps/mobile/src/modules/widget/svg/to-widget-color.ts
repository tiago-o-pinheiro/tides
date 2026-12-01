import type { RgbaColor } from 'react-native-android-widget'
import { splitColorAlpha } from './split-color-alpha'

/**
 * react-native-android-widget types colour props as the template literal
 * `rgba(${number}, ${number}, ${number}, ${number})` — spaced, unlike this
 * codebase's token strings. A plain computed `string` (this module's own
 * `alpha()` included) is never assignable to that type, so every widget
 * colour prop is built through here instead.
 */
export const toWidgetColor = (color: string, opacity?: number): RgbaColor => {
  const parsed = splitColorAlpha(color)
  const a = opacity ?? parsed.opacity
  return `rgba(${parsed.r}, ${parsed.g}, ${parsed.b}, ${a})`
}
