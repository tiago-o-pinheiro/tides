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

import { readingLineOpacity } from './reading-line-opacity'

const LINE_HEIGHT = 30
const VIEWPORT = LINE_HEIGHT * 6
const LINE_COUNT = 12
const CONTENT = LINE_HEIGHT * LINE_COUNT

const opacityAt = (lineIndex: number, scrollY: number): number =>
  readingLineOpacity({
    lineTop: lineIndex * LINE_HEIGHT,
    lineHeight: LINE_HEIGHT,
    bandLineHeight: LINE_HEIGHT,
    bodyOffsetY: 0,
    scrollY,
    viewport: VIEWPORT,
    content: CONTENT,
    gate: 1,
  })

describe('[readingLineOpacity]', () => {
  it('Given content that fits the viewport, should leave every line untouched', () => {
    const opacity = readingLineOpacity({
      lineTop: 0,
      lineHeight: LINE_HEIGHT,
      bandLineHeight: LINE_HEIGHT,
      bodyOffsetY: 0,
      scrollY: 0,
      viewport: VIEWPORT,
      content: VIEWPORT,
      gate: 0,
    })

    expect(opacity).toBe(1)
  })

  it('Given the resting scroll position, should keep the first line crisp and pre-fade the last visible ones', () => {
    expect(opacityAt(0, 0)).toBe(1)
    expect(opacityAt(1, 0)).toBe(1)

    const lastVisible = opacityAt(5, 0)
    const secondToLastVisible = opacityAt(4, 0)

    expect(lastVisible).toBeLessThan(secondToLastVisible)
    expect(secondToLastVisible).toBeLessThan(1)
    expect(lastVisible).toBeGreaterThan(0)
  })

  it('Given the end of the scroll, should land the final line at full opacity', () => {
    const scrolledToEnd = CONTENT - VIEWPORT

    expect(opacityAt(LINE_COUNT - 1, scrolledToEnd)).toBe(1)
    expect(opacityAt(0, scrolledToEnd)).toBe(0)
  })

  it('Given a line inside the top band while scrolled, should dim it below the lines beneath it', () => {
    const scrollY = LINE_HEIGHT * 4 + 10

    expect(opacityAt(4, scrollY)).toBeLessThan(opacityAt(5, scrollY))
    expect(opacityAt(5, scrollY)).toBeLessThan(opacityAt(6, scrollY))
    expect(opacityAt(6, scrollY)).toBe(1)
  })

  it('Given a continuous scroll, should glide a line opacity without steps', () => {
    const samples = [0, 4, 8, 12, 16, 20].map((offset) => opacityAt(5, offset))

    samples.forEach((value, index) => {
      const previous = samples[index - 1]
      if (previous === undefined) return
      expect(value).toBeGreaterThan(previous)
    })
  })
})
