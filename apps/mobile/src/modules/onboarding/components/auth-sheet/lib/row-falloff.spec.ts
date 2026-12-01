import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (t: number) => t,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (t: number) => t,
    cubic: (t: number) => t,
  },
}))

import { rowFalloffOpacity } from './row-falloff'

const LINE = 22
const ROW_HEIGHT = 64
const VIEWPORT = 600
const CONTENT = 1400

const opacityOf = (
  rowTop: number,
  rowHeight: number,
  scrollY: number,
  content = CONTENT,
): number =>
  rowFalloffOpacity({
    rowTop,
    rowHeight,
    bandLineHeight: LINE,
    scrollY,
    viewport: VIEWPORT,
    content,
  })

describe('rowFalloffOpacity', () => {
  it('Given a body that fits, should keep every row fully opaque', () => {
    expect(opacityOf(500, ROW_HEIGHT, 0, VIEWPORT)).toBe(1)
  })

  it('Given a row 60 pt above the bottom edge, should keep it fully opaque', () => {
    expect(opacityOf(VIEWPORT - 60 - ROW_HEIGHT, ROW_HEIGHT, 0)).toBe(1)
  })

  it('Given a row crossing the bottom edge, should fade it', () => {
    expect(opacityOf(VIEWPORT - ROW_HEIGHT / 2, ROW_HEIGHT, 0)).toBeLessThan(1)
  })

  it('Given a 550-tall block scrolled into a 600 viewport, should keep its middle fully opaque', () => {
    const top = 400
    const height = 550
    const scrollY = top - 20
    expect(opacityOf(top, height, scrollY)).toBe(1)
  })

  it('Given a body scrolled to the end, should leave the last row fully opaque', () => {
    expect(opacityOf(CONTENT - ROW_HEIGHT, ROW_HEIGHT, CONTENT - VIEWPORT)).toBe(1)
  })

  it('Given a row near the top edge of a scrolled body, should fade it', () => {
    expect(opacityOf(300, ROW_HEIGHT, 320)).toBeLessThan(1)
  })
})
