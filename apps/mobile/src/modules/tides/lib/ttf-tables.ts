import { readFileSync } from 'node:fs'

type TableOffsets = Record<string, number>

const readTableOffsets = (font: Buffer): TableOffsets => {
  const tableCount = font.readUInt16BE(4)
  const offsets: TableOffsets = {}
  for (let index = 0; index < tableCount; index += 1) {
    const record = 12 + index * 16
    offsets[font.toString('ascii', record, record + 4)] = font.readUInt32BE(record + 8)
  }
  return offsets
}

const readUnicodeSubtableOffset = (font: Buffer, cmapOffset: number, fontPath: string): number => {
  const encodingCount = font.readUInt16BE(cmapOffset + 2)
  let chosen = -1
  let chosenRank = -1
  for (let index = 0; index < encodingCount; index += 1) {
    const record = cmapOffset + 4 + index * 8
    const platformId = font.readUInt16BE(record)
    const encodingId = font.readUInt16BE(record + 2)
    const subtableOffset = cmapOffset + font.readUInt32BE(record + 4)
    if (font.readUInt16BE(subtableOffset) !== 4) continue
    const rank =
      platformId === 3 && encodingId === 10
        ? 3
        : platformId === 3 && encodingId === 1
          ? 2
          : platformId === 0
            ? 1
            : 0
    if (rank > chosenRank) {
      chosenRank = rank
      chosen = subtableOffset
    }
  }
  if (chosen < 0) throw new Error(`no unicode cmap format 4 subtable in ${fontPath}`)
  return chosen
}

const readGlyphIndex = (font: Buffer, subtableOffset: number): Map<number, number> => {
  const segCountX2 = font.readUInt16BE(subtableOffset + 6)
  const endCodes = subtableOffset + 14
  const startCodes = endCodes + segCountX2 + 2
  const idDeltas = startCodes + segCountX2
  const idRangeOffsets = idDeltas + segCountX2

  const glyphOf = new Map<number, number>()
  for (let segment = 0; segment < segCountX2 / 2; segment += 1) {
    const end = font.readUInt16BE(endCodes + segment * 2)
    const start = font.readUInt16BE(startCodes + segment * 2)
    const delta = font.readInt16BE(idDeltas + segment * 2)
    const rangeOffset = font.readUInt16BE(idRangeOffsets + segment * 2)
    for (let code = start; code <= end && code !== 0xffff; code += 1) {
      let glyph: number
      if (rangeOffset === 0) {
        glyph = (code + delta) & 0xffff
      } else {
        glyph = font.readUInt16BE(idRangeOffsets + segment * 2 + rangeOffset + (code - start) * 2)
        if (glyph !== 0) glyph = (glyph + delta) & 0xffff
      }
      if (glyph !== 0) glyphOf.set(code, glyph)
    }
  }
  return glyphOf
}

export type TtfTables = {
  font: Buffer
  offsets: TableOffsets
  unitsPerEm: number
  glyphOf: Map<number, number>
}

export const readTtfTables = (fontPath: string): TtfTables => {
  const font = readFileSync(fontPath)
  const offsets = readTableOffsets(font)
  return {
    font,
    offsets,
    unitsPerEm: font.readUInt16BE(offsets.head! + 18),
    glyphOf: readGlyphIndex(font, readUnicodeSubtableOffset(font, offsets.cmap!, fontPath)),
  }
}
