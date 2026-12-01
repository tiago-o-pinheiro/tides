import { describe, expect, it } from 'vitest'
import {
  drawableDirName,
  nominalCellSizeDp,
  previewDrawableFileName,
  previewPixelSize,
  PREVIEW_DENSITIES,
} from './preview-densities'

const pixelSizesFor = (cells: { width: number; height: number }) =>
  PREVIEW_DENSITIES.map(({ bucket, scale }) => ({
    bucket,
    ...previewPixelSize(nominalCellSizeDp(cells), scale),
  }))

describe('[preview-densities]', () => {
  it("Given Android's nominal cell sizing, should put a 4×2 widget at 250×110dp and a 2×2 at 110×110dp", () => {
    expect(nominalCellSizeDp({ width: 4, height: 2 })).toEqual({ width: 250, height: 110 })
    expect(nominalCellSizeDp({ width: 2, height: 2 })).toEqual({ width: 110, height: 110 })
  })

  it('Given the sky widget, should map the five buckets onto the locked pixel table', () => {
    expect(pixelSizesFor({ width: 4, height: 2 })).toEqual([
      { bucket: 'mdpi', width: 250, height: 110 },
      { bucket: 'hdpi', width: 375, height: 165 },
      { bucket: 'xhdpi', width: 500, height: 220 },
      { bucket: 'xxhdpi', width: 750, height: 330 },
      { bucket: 'xxxhdpi', width: 1000, height: 440 },
    ])
  })

  it('Given the today widget, should map the five buckets onto the locked pixel table', () => {
    expect(pixelSizesFor({ width: 2, height: 2 })).toEqual([
      { bucket: 'mdpi', width: 110, height: 110 },
      { bucket: 'hdpi', width: 165, height: 165 },
      { bucket: 'xhdpi', width: 220, height: 220 },
      { bucket: 'xxhdpi', width: 330, height: 330 },
      { bucket: 'xxxhdpi', width: 440, height: 440 },
    ])
  })

  it('Given a locale qualifier, should order it before the density so Android can resolve the bucket', () => {
    expect(drawableDirName('xxhdpi', null)).toBe('drawable-xxhdpi')
    expect(drawableDirName('xxhdpi', 'pt-rBR')).toBe('drawable-pt-rBR-xxhdpi')
  })

  it('Given a widget name, should produce the drawable file name the provider XML references', () => {
    expect(previewDrawableFileName('SkyWidget')).toBe('skywidget_preview.png')
    expect(previewDrawableFileName('TodayWidget')).toBe('todaywidget_preview.png')
  })
})
