import { deflateSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { readPng } from './read-png'

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

const chunk = (type: string, data: Buffer): Buffer => {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  return Buffer.concat([length, Buffer.from(type, 'ascii'), data, Buffer.alloc(4)])
}

const ihdr = (width: number, height: number, colorType = 6, bitDepth = 8): Buffer => {
  const data = Buffer.alloc(13)
  data.writeUInt32BE(width, 0)
  data.writeUInt32BE(height, 4)
  data.writeUInt8(bitDepth, 8)
  data.writeUInt8(colorType, 9)
  return data
}

/** Filtered scanlines are supplied verbatim so each filter's reconstruction is what is under test. */
const encode = (
  width: number,
  height: number,
  scanlines: readonly number[][],
  colorType = 6,
  bitDepth = 8,
): Buffer =>
  Buffer.concat([
    SIGNATURE,
    chunk('IHDR', ihdr(width, height, colorType, bitDepth)),
    chunk('IDAT', deflateSync(Buffer.from(scanlines.flat()))),
    chunk('IEND', Buffer.alloc(0)),
  ])

describe('[read-png]', () => {
  it('Given an unfiltered RGBA image, should read back its size and every channel', () => {
    const image = readPng(encode(2, 1, [[0, 10, 20, 30, 40, 50, 60, 70, 80]]))

    expect({ width: image.width, height: image.height }).toEqual({ width: 2, height: 1 })
    expect(image.pixelAt(0, 0)).toEqual({ r: 10, g: 20, b: 30, a: 40 })
    expect(image.pixelAt(1, 0)).toEqual({ r: 50, g: 60, b: 70, a: 80 })
  })

  it('Given a Sub-filtered row, should add the pixel to its left', () => {
    const image = readPng(encode(2, 1, [[1, 10, 20, 30, 40, 5, 5, 5, 5]]))

    expect(image.pixelAt(1, 0)).toEqual({ r: 15, g: 25, b: 35, a: 45 })
  })

  it('Given an Up-filtered row, should add the pixel above', () => {
    const image = readPng(
      encode(1, 2, [
        [0, 10, 20, 30, 40],
        [2, 1, 2, 3, 4],
      ]),
    )

    expect(image.pixelAt(0, 1)).toEqual({ r: 11, g: 22, b: 33, a: 44 })
  })

  it('Given an Average-filtered row, should add the floored mean of left and above', () => {
    const image = readPng(
      encode(2, 2, [
        [0, 10, 0, 0, 0, 20, 0, 0, 0],
        [3, 0, 0, 0, 0, 7, 0, 0, 0],
      ]),
    )

    expect(image.pixelAt(0, 1).r).toBe(5)
    expect(image.pixelAt(1, 1).r).toBe(19)
  })

  it('Given a Paeth-filtered row, should pick the predictor nearest left + above − upper-left', () => {
    const image = readPng(
      encode(2, 2, [
        [0, 10, 0, 0, 0, 200, 0, 0, 0],
        [4, 0, 0, 0, 0, 3, 0, 0, 0],
      ]),
    )

    expect(image.pixelAt(0, 1).r).toBe(10)
    expect(image.pixelAt(1, 1).r).toBe(203)
  })

  it('Given a file that is not a PNG, should throw rather than decode noise', () => {
    expect(() => readPng(Buffer.from('not a png at all'))).toThrow(/Not a PNG/)
  })

  it('Given an opaque-RGB PNG, should throw — an alpha-less preview is the blank-plate symptom returning', () => {
    expect(() => readPng(encode(1, 1, [[0, 1, 2, 3]], 2))).toThrow(/colour type 2/)
  })

  it('Given a pixel outside the image, should throw rather than return a phantom colour', () => {
    const image = readPng(encode(1, 1, [[0, 1, 2, 3, 4]]))

    expect(() => image.pixelAt(1, 0)).toThrow(/outside a 1×1 image/)
  })
})
