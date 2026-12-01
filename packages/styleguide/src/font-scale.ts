/**
 * Fabric Android applies `maxFontSizeMultiplier` to `fontSize`
 * (`TextAttributeProps.java:439`) and not to `lineHeight` (`:381`); iOS caps both
 * (`RCTTextAttributes.mm:139`). Any explicit `lineHeight` on scalable text must go
 * through `cappedLineHeight`, or state why it does not need to.
 */
export type LineHeightPlatform = 'android' | 'ios' | 'web' | 'windows' | 'macos'

export const cappedFontScale = (rawFontScale: number, ceiling: number): number =>
  Math.min(rawFontScale, ceiling)

export const scalesLineHeightRaw = (platform: LineHeightPlatform): boolean =>
  platform === 'android'

export const renderedLineHeightScale = (
  platform: LineHeightPlatform,
  rawFontScale: number,
  ceiling: number,
): number =>
  scalesLineHeightRaw(platform) ? rawFontScale : cappedFontScale(rawFontScale, ceiling)

export const cappedLineHeight = (
  lineHeight: number,
  rawFontScale: number,
  ceiling: number,
  scalesRaw: boolean,
): number =>
  scalesRaw && rawFontScale > ceiling ? (lineHeight * ceiling) / rawFontScale : lineHeight

export const renderedLineHeight = (
  lineHeight: number,
  platform: LineHeightPlatform,
  rawFontScale: number,
  ceiling: number,
): number =>
  cappedLineHeight(lineHeight, rawFontScale, ceiling, scalesLineHeightRaw(platform)) *
  renderedLineHeightScale(platform, rawFontScale, ceiling)
