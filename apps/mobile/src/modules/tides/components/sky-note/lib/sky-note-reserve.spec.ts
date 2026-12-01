import { describe, expect, it, vi } from 'vitest'
import {
  renderedLineHeight,
  SKY_NOTE_FONT_SCALE_CEILING,
  SKY_NOTE_LINE_ROUNDING_SLACK,
  SKY_NOTE_LINES,
  skyNoteLineHeight,
  skyNoteReserve,
  spacing,
  typography,
  type LineHeightPlatform,
} from '@tides/styleguide'
import { skyNoteBlockHeight } from './sky-note-reserve'

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (t: number) => t,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (t: number) => t,
    cubic: (t: number) => t,
  },
}))

const ROOMY_WINDOW_WIDTH = 393
const NARROW_WINDOW_WIDTH = 320
const SHORT_WINDOW_HEIGHT = 600
const TALL_WINDOW_HEIGHT = 800

const twoLinesOf = (lineHeight: number): number =>
  SKY_NOTE_LINES * lineHeight + SKY_NOTE_LINES * SKY_NOTE_LINE_ROUNDING_SLACK

const renderedFootprint = (
  windowWidth: number,
  windowHeight: number,
  rawFontScale: number,
): number => spacing[4] + skyNoteBlockHeight(windowWidth, windowHeight, rawFontScale)

const renderedNoteLineHeight = (
  windowWidth: number,
  windowHeight: number,
  rawFontScale: number,
  platform: LineHeightPlatform,
): number =>
  renderedLineHeight(
    skyNoteLineHeight(
      windowWidth,
      windowHeight,
      Math.min(rawFontScale, SKY_NOTE_FONT_SCALE_CEILING),
    ),
    platform,
    rawFontScale,
    SKY_NOTE_FONT_SCALE_CEILING,
  )

describe('[skyNoteBlockHeight]', () => {
  it('Given system font scale 1.0, should equal the reserve budgeted by the layout', () => {
    expect(renderedFootprint(ROOMY_WINDOW_WIDTH, SHORT_WINDOW_HEIGHT, 1)).toBe(
      skyNoteReserve(ROOMY_WINDOW_WIDTH, SHORT_WINDOW_HEIGHT, 1),
    )
    expect(renderedFootprint(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 1)).toBe(
      skyNoteReserve(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 1),
    )
  })

  it('Given system font scale at the sky-note ceiling, should equal the reserve budgeted by the layout', () => {
    expect(renderedFootprint(ROOMY_WINDOW_WIDTH, SHORT_WINDOW_HEIGHT, 1.3)).toBe(
      skyNoteReserve(ROOMY_WINDOW_WIDTH, SHORT_WINDOW_HEIGHT, 1.3),
    )
    expect(renderedFootprint(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 1.3)).toBe(
      skyNoteReserve(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 1.3),
    )
  })

  it('Given system font scale past the ceiling, should stop growing only because the rendered text stops with it', () => {
    const heightAtCeiling = skyNoteBlockHeight(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 1.3)
    const heightPastCeiling = skyNoteBlockHeight(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 2)

    expect(heightPastCeiling).toBe(heightAtCeiling)

    for (const platform of ['android', 'ios'] as const) {
      expect(
        renderedNoteLineHeight(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 2, platform),
      ).toBeCloseTo(
        renderedNoteLineHeight(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 1.3, platform),
        10,
      )
    }
  })

  it('Given a short window, should reserve two lines at the compact line height', () => {
    expect(skyNoteReserve(ROOMY_WINDOW_WIDTH, SHORT_WINDOW_HEIGHT, 1)).toBe(
      spacing[4] + twoLinesOf(typography.skyNoteCompact.lineHeight),
    )
  })

  it('Given a roomy window, should reserve two lines at the standard line height', () => {
    expect(skyNoteReserve(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 1)).toBe(
      spacing[4] + twoLinesOf(typography.voiceSmall.lineHeight),
    )
  })

  it('Given a tall but narrow window at the font-scale ceiling, should step down to the compact line height on width alone', () => {
    expect(skyNoteReserve(NARROW_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 1.3)).toBe(
      spacing[4] + twoLinesOf(typography.skyNoteCompact.lineHeight * 1.3),
    )
  })

  it('Given a short window, should reserve less than a roomy window', () => {
    expect(skyNoteReserve(ROOMY_WINDOW_WIDTH, SHORT_WINDOW_HEIGHT, 1)).toBeLessThan(
      skyNoteReserve(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 1),
    )
  })

  it('Given a block sized without knowing today sentence, should still hold every line the note may render', () => {
    expect(skyNoteBlockHeight(ROOMY_WINDOW_WIDTH, TALL_WINDOW_HEIGHT, 1)).toBe(
      twoLinesOf(typography.voiceSmall.lineHeight),
    )
  })
})
