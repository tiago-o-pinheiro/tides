import { readTtfTables } from './ttf-tables'

export type TextWidthDp = (text: string, fontSize: number) => number

/**
 * `hhea` ascender − descender + lineGap: the box Android measures from once an explicit
 * `lineHeight` is dropped and `includeFontPadding` is off, and the box iOS always uses.
 */
export const readNaturalLineBoxEm = (fontPath: string): number => {
  const { font, offsets, unitsPerEm } = readTtfTables(fontPath)
  const hhea = offsets.hhea!
  return (
    (font.readInt16BE(hhea + 4) - font.readInt16BE(hhea + 6) + font.readInt16BE(hhea + 8)) /
    unitsPerEm
  )
}

export const createTextWidth = (fontPath: string): TextWidthDp => {
  const { font, offsets, unitsPerEm, glyphOf } = readTtfTables(fontPath)
  const horizontalMetricCount = font.readUInt16BE(offsets.hhea! + 34)
  const advanceOf = (glyph: number): number =>
    font.readUInt16BE(offsets.hmtx! + Math.min(glyph, horizontalMetricCount - 1) * 4)

  return (text, fontSize) => {
    let units = 0
    for (const character of text) {
      units += advanceOf(glyphOf.get(character.codePointAt(0)!) ?? 0)
    }
    return (units / unitsPerEm) * fontSize
  }
}

export const createGreedyLineCount =
  (textWidthDp: TextWidthDp) =>
  (text: string, fontSize: number, availableDp: number): number => {
    let lines = 1
    let line = ''
    for (const word of text.split(' ')) {
      const candidate = line === '' ? word : `${line} ${word}`
      if (line === '' || textWidthDp(candidate, fontSize) <= availableDp) {
        line = candidate
      } else {
        lines += 1
        line = word
      }
    }
    return lines
  }
