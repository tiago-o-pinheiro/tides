export type ParsedColor = { r: number; g: number; b: number; opacity: number }

const HEX_MATCH = /^#([0-9a-fA-F]{6})$/
const RGBA_MATCH = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/

/**
 * AndroidSVG's rgba() support is not guaranteed the way it is in
 * react-native-svg, and RNAW's own colour props are typed to a stricter
 * `rgba(${number}, ${number}, ${number}, ${number})` template than this
 * codebase's design tokens produce. Parsing to numeric components once
 * lets every render target (SVG fill strings, widget colour props) format
 * its own string instead of guessing at a source colour's punctuation.
 */
export const splitColorAlpha = (color: string): ParsedColor => {
  const hexMatch = color.match(HEX_MATCH)
  if (hexMatch) {
    const hex = hexMatch[1] as string
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      opacity: 1,
    }
  }

  const rgbaMatch = color.match(RGBA_MATCH)
  if (rgbaMatch) {
    const [, r, g, b, a] = rgbaMatch
    return { r: Number(r), g: Number(g), b: Number(b), opacity: a === undefined ? 1 : Number(a) }
  }

  throw new Error(`splitColorAlpha: unsupported color format "${color}"`)
}
