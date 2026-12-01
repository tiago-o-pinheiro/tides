import { readTtfTables } from './ttf-tables'

export type InkExtents = { yMin: number; yMax: number }

export type FontMetrics = {
  unitsPerEm: number
  ascender: number
  descender: number
  lineGap: number
  naturalLineHeight: (fontSize: number) => number
  inkExtents: (text: string) => InkExtents
  inkCentreFromBandTop: (text: string, fontSize: number, bandHeight: number) => number
}

export const createFontMetrics = (fontPath: string): FontMetrics => {
  const { font, offsets, unitsPerEm, glyphOf } = readTtfTables(fontPath)
  const longLocaFormat = font.readInt16BE(offsets.head! + 50) === 1
  const ascender = font.readInt16BE(offsets.hhea! + 4)
  const descender = font.readInt16BE(offsets.hhea! + 6)
  const lineGap = font.readInt16BE(offsets.hhea! + 8)

  const glyphDataRange = (glyph: number): [number, number] =>
    longLocaFormat
      ? [font.readUInt32BE(offsets.loca! + glyph * 4), font.readUInt32BE(offsets.loca! + (glyph + 1) * 4)]
      : [
          font.readUInt16BE(offsets.loca! + glyph * 2) * 2,
          font.readUInt16BE(offsets.loca! + (glyph + 1) * 2) * 2,
        ]

  const glyphInkExtents = (glyph: number): InkExtents | null => {
    const [start, end] = glyphDataRange(glyph)
    if (end <= start) return null
    const header = offsets.glyf! + start
    return { yMin: font.readInt16BE(header + 4), yMax: font.readInt16BE(header + 8) }
  }

  const naturalLineHeight = (fontSize: number): number =>
    ((ascender + Math.abs(descender) + lineGap) / unitsPerEm) * fontSize

  const inkExtents = (text: string): InkExtents => {
    let yMin = Infinity
    let yMax = -Infinity
    for (const character of text) {
      const glyph = glyphOf.get(character.codePointAt(0)!)
      if (glyph === undefined) continue
      const extents = glyphInkExtents(glyph)
      if (extents === null) continue
      yMin = Math.min(yMin, extents.yMin)
      yMax = Math.max(yMax, extents.yMax)
    }
    if (yMin === Infinity) throw new Error(`no outlined glyph for "${text}" in ${fontPath}`)
    return { yMin, yMax }
  }

  const inkCentreFromBandTop = (text: string, fontSize: number, bandHeight: number): number => {
    const baselineFromBandTop =
      (bandHeight - naturalLineHeight(fontSize)) / 2 + (ascender / unitsPerEm) * fontSize
    const { yMin, yMax } = inkExtents(text)
    return baselineFromBandTop - (((yMax + yMin) / 2 / unitsPerEm) * fontSize)
  }

  return {
    unitsPerEm,
    ascender,
    descender,
    lineGap,
    naturalLineHeight,
    inkExtents,
    inkCentreFromBandTop,
  }
}
