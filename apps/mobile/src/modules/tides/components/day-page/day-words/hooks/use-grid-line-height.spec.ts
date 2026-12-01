import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { renderedLineHeight, sizes, typography } from '@tides/styleguide'

const device = vi.hoisted(() => ({
  os: 'ios' as 'ios' | 'android',
  fontScale: 1,
  pixelRatio: 3,
}))

vi.mock('react-native', () => ({
  Platform: {
    get OS() {
      return device.os
    },
  },
  PixelRatio: {
    roundToNearestPixel: (size: number) => Math.round(size * device.pixelRatio) / device.pixelRatio,
  },
  useWindowDimensions: () => ({ width: 393, height: 852, scale: device.pixelRatio, fontScale: device.fontScale }),
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { useGridLineHeight } from './use-grid-line-height'

const PROSE_CEILING = sizes.fontScaleCeiling.body
const PAGE_VOICE = typography.reading.lineHeight

const gridOf = () => {
  let grid!: ReturnType<typeof useGridLineHeight>
  const Probe = () => {
    grid = useGridLineHeight(PAGE_VOICE, PROSE_CEILING)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return grid
}

const toPixelGrid = (size: number): number => Math.round(size * device.pixelRatio) / device.pixelRatio

const onPixelGrid = (size: number): boolean => {
  const pixels = size * device.pixelRatio
  return Math.abs(pixels - Math.round(pixels)) < 1e-9
}

beforeEach(() => {
  device.os = 'ios'
  device.fontScale = 1
  device.pixelRatio = 3
})

describe('[useGridLineHeight]', () => {
  it('Given iPhone at 1.118, where thirty points scale to 33.54, should seat every row on the pixel grid', () => {
    device.fontScale = 1.118
    const { lineHeight, rowHeight } = gridOf()

    expect(renderedLineHeight(PAGE_VOICE, 'ios', 1.118, PROSE_CEILING)).toBeCloseTo(33.54, 6)
    expect(rowHeight).toBeCloseTo(101 / 3, 9)
    expect(onPixelGrid(rowHeight!)).toBe(true)
    expect(lineHeight * 1.118).toBeCloseTo(rowHeight!, 9)
  })

  it('Given iPhone at 1.118 and nine lines, should make nine laid-out rows and one nine-line text the same height', () => {
    device.fontScale = 1.118
    const { lineHeight, rowHeight } = gridOf()
    const shownLine = lineHeight * 1.118

    const nineRows = 9 * toPixelGrid(shownLine)
    const nineLineText = toPixelGrid(9 * shownLine)

    expect(nineRows).toBeCloseTo(nineLineText, 9)
    expect(9 * rowHeight!).toBeCloseTo(nineLineText, 9)
  })

  it('Given the unrounded thirty points at 1.118, should show the point the rows and the text used to disagree by', () => {
    const shownLine = PAGE_VOICE * 1.118

    expect(9 * toPixelGrid(shownLine) - toPixelGrid(9 * shownLine)).toBeCloseTo(1, 9)
  })

  it.each([1, 2])('Given iPhone at %s, where the line already lands on the grid, should leave it as it was', (fontScale) => {
    device.fontScale = fontScale
    const { lineHeight, rowHeight } = gridOf()

    expect(lineHeight).toBe(PAGE_VOICE)
    expect(rowHeight).toBe(PAGE_VOICE * fontScale)
  })

  it('Given iPhone past the prose ceiling, should round the capped row and keep it capped', () => {
    device.fontScale = 2.353
    const { rowHeight } = gridOf()

    expect(rowHeight).toBe(PAGE_VOICE * PROSE_CEILING)
  })

  it('Given a 2x iPhone at 1.118, should round to its own grid', () => {
    device.fontScale = 1.118
    device.pixelRatio = 2
    const { rowHeight } = gridOf()

    expect(rowHeight).toBe(33.5)
  })

  it.each([1, 1.118, 2.353])('Given Android at %s, should keep the capped line height it already lays out exactly, and name no row', (fontScale) => {
    device.os = 'android'
    device.fontScale = fontScale
    const { lineHeight, rowHeight } = gridOf()

    expect(lineHeight).toBe(fontScale > PROSE_CEILING ? (PAGE_VOICE * PROSE_CEILING) / fontScale : PAGE_VOICE)
    expect(rowHeight).toBeNull()
  })
})
