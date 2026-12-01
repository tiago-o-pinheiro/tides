import { palettes, type ColorPalette, type ThemeScheme } from '@tides/styleguide'

export const byScheme = <Value>(
  build: (colors: ColorPalette, scheme: ThemeScheme) => Value,
): ((scheme: ThemeScheme) => Value) => {
  const valueByScheme = new Map<ThemeScheme, Value>()
  return (scheme) => {
    if (valueByScheme.has(scheme)) return valueByScheme.get(scheme) as Value
    const built = build(palettes[scheme], scheme)
    valueByScheme.set(scheme, built)
    return built
  }
}
