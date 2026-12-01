import { inflateSync } from 'node:zlib'

const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
const RGBA_COLOR_TYPE = 6
const BYTES_PER_PIXEL = 4

export type PngPixel = { r: number; g: number; b: number; a: number }

export type PngImage = {
  width: number
  height: number
  pixelAt: (x: number, y: number) => PngPixel
}

const paeth = (left: number, above: number, upperLeft: number): number => {
  const estimate = left + above - upperLeft
  const distanceLeft = Math.abs(estimate - left)
  const distanceAbove = Math.abs(estimate - above)
  const distanceUpperLeft = Math.abs(estimate - upperLeft)
  if (distanceLeft <= distanceAbove && distanceLeft <= distanceUpperLeft) return left
  return distanceAbove <= distanceUpperLeft ? above : upperLeft
}

const unfilter = (raw: Buffer, width: number, height: number): Uint8Array => {
  const stride = width * BYTES_PER_PIXEL
  const pixels = new Uint8Array(stride * height)

  for (let row = 0; row < height; row += 1) {
    const filterType = raw[row * (stride + 1)]
    const lineStart = row * (stride + 1) + 1
    const outStart = row * stride

    for (let index = 0; index < stride; index += 1) {
      const value = raw[lineStart + index] ?? 0
      const left = index >= BYTES_PER_PIXEL ? (pixels[outStart + index - BYTES_PER_PIXEL] ?? 0) : 0
      const above = row > 0 ? (pixels[outStart - stride + index] ?? 0) : 0
      const upperLeft =
        row > 0 && index >= BYTES_PER_PIXEL
          ? (pixels[outStart - stride + index - BYTES_PER_PIXEL] ?? 0)
          : 0

      const restored =
        filterType === 0
          ? value
          : filterType === 1
            ? value + left
            : filterType === 2
              ? value + above
              : filterType === 3
                ? value + Math.floor((left + above) / 2)
                : filterType === 4
                  ? value + paeth(left, above, upperLeft)
                  : null

      if (restored === null) {
        throw new Error(`[widget-previews] Unsupported PNG filter type ${String(filterType)} on row ${row}.`)
      }
      pixels[outStart + index] = restored & 0xff
    }
  }

  return pixels
}

/**
 * Enough of the PNG spec to read back what the generator wrote — eight-bit
 * non-interlaced RGBA, which is the only thing Chrome's screenshot emits.
 * Test-time only; it exists so the checked-in assets can be asserted on pixel
 * values instead of on file size.
 */
export const readPng = (bytes: Buffer): PngImage => {
  if (SIGNATURE.some((byte, index) => bytes[index] !== byte)) {
    throw new Error('[widget-previews] Not a PNG file.')
  }

  let offset = SIGNATURE.length
  let header: { width: number; height: number } | null = null
  const dataChunks: Buffer[] = []

  while (offset < bytes.length) {
    const length = bytes.readUInt32BE(offset)
    const type = bytes.toString('ascii', offset + 4, offset + 8)
    const data = bytes.subarray(offset + 8, offset + 8 + length)

    if (type === 'IHDR') {
      const bitDepth = data.readUInt8(8)
      const colorType = data.readUInt8(9)
      const interlace = data.readUInt8(12)
      if (bitDepth !== 8 || colorType !== RGBA_COLOR_TYPE || interlace !== 0) {
        throw new Error(
          `[widget-previews] Expected 8-bit non-interlaced RGBA, got bit depth ${bitDepth}, colour type ${colorType}, interlace ${interlace}.`,
        )
      }
      header = { width: data.readUInt32BE(0), height: data.readUInt32BE(4) }
    }
    if (type === 'IDAT') dataChunks.push(Buffer.from(data))
    if (type === 'IEND') break

    offset += length + 12
  }

  if (header === null) throw new Error('[widget-previews] PNG has no IHDR chunk.')
  const { width, height } = header
  const pixels = unfilter(inflateSync(Buffer.concat(dataChunks)), width, height)

  return {
    width,
    height,
    pixelAt: (x, y) => {
      if (x < 0 || y < 0 || x >= width || y >= height) {
        throw new Error(`[widget-previews] Pixel (${x}, ${y}) is outside a ${width}×${height} image.`)
      }
      const index = (y * width + x) * BYTES_PER_PIXEL
      return {
        r: pixels[index] ?? 0,
        g: pixels[index + 1] ?? 0,
        b: pixels[index + 2] ?? 0,
        a: pixels[index + 3] ?? 0,
      }
    },
  }
}
