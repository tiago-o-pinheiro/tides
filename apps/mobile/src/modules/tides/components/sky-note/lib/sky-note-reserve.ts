import {
  cappedFontScale,
  SKY_NOTE_FONT_SCALE_CEILING,
  skyNoteReserve,
  spacing,
} from '@tides/styleguide'

export const skyNoteCappedFontScale = (rawFontScale: number): number =>
  cappedFontScale(rawFontScale, SKY_NOTE_FONT_SCALE_CEILING)

export const skyNoteBlockHeight = (
  windowWidth: number,
  windowHeight: number,
  rawFontScale: number,
): number =>
  skyNoteReserve(windowWidth, windowHeight, skyNoteCappedFontScale(rawFontScale)) - spacing[4]
