export type PreviewDensity = { bucket: string; scale: number }

export const PREVIEW_DENSITIES: readonly PreviewDensity[] = [
  { bucket: 'mdpi', scale: 1 },
  { bucket: 'hdpi', scale: 1.5 },
  { bucket: 'xhdpi', scale: 2 },
  { bucket: 'xxhdpi', scale: 3 },
  { bucket: 'xxxhdpi', scale: 4 },
]

export type PreviewSizeDp = { width: number; height: number }

/**
 * Android's own nominal cell sizing — the same `70·n − 30` the widget's size
 * resolver documents. Deriving the preview's dp box from the declared
 * `targetCellWidth`/`targetCellHeight` is what keeps the asset's aspect equal
 * to the cell the launcher will actually give the widget.
 */
export const nominalCellSizeDp = (cells: { width: number; height: number }): PreviewSizeDp => ({
  width: 70 * cells.width - 30,
  height: 70 * cells.height - 30,
})

export const previewPixelSize = (sizeDp: PreviewSizeDp, scale: number): PreviewSizeDp => ({
  width: Math.round(sizeDp.width * scale),
  height: Math.round(sizeDp.height * scale),
})

export const drawableDirName = (bucket: string, localeQualifier: string | null): string =>
  localeQualifier === null ? `drawable-${bucket}` : `drawable-${localeQualifier}-${bucket}`

export const previewDrawableFileName = (widgetName: string): string =>
  `${widgetName.toLowerCase()}_preview.png`
