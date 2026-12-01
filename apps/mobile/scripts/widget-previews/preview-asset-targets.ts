import { join } from 'node:path'
import type { SupportedLocale } from '@tides/translations'
import {
  drawableDirName,
  nominalCellSizeDp,
  previewDrawableFileName,
  previewPixelSize,
  PREVIEW_DENSITIES,
  type PreviewSizeDp,
} from './preview-densities'
import { MOBILE_APP_ROOT } from './preview-document'
import { PREVIEW_LOCALES, SKY_PREVIEW_SCENE, TODAY_PREVIEW_SCENE } from './preview-scenes'

export const PREVIEW_ASSET_DIR = join(MOBILE_APP_ROOT, 'assets', 'widget-previews')

export type PreviewScene = { widgetName: string; cells: { width: number; height: number } }

export const PREVIEW_SCENES: readonly PreviewScene[] = [SKY_PREVIEW_SCENE, TODAY_PREVIEW_SCENE]

/**
 * English only, measured rather than assumed: all four locales across five
 * densities rasterize to 2,453 KiB, well past the 1.5 MB the decision was gated
 * on; English alone is 620 KiB. Adding a locale here regenerates its bucket set,
 * so the trade can be re-measured whenever the budget changes. The picker's
 * *name* and *description* are localized in all four regardless —
 * `with-android-widget-strings` owns those, and they are the strings that carry
 * the meaning. The image carries the object.
 */
export const PREVIEW_ASSET_LOCALES: readonly SupportedLocale[] = ['en']

export type PreviewAssetTarget = {
  widgetName: string
  locale: SupportedLocale
  resourceQualifier: string | null
  bucket: string
  scale: number
  sizeDp: PreviewSizeDp
  pixelSize: PreviewSizeDp
  drawableDir: string
  fileName: string
  absolutePath: string
}

export const previewAssetTargets = (): PreviewAssetTarget[] =>
  PREVIEW_LOCALES.filter((entry) => PREVIEW_ASSET_LOCALES.includes(entry.locale)).flatMap(
    ({ locale, resourceQualifier }) =>
      PREVIEW_SCENES.flatMap((scene) =>
        PREVIEW_DENSITIES.map(({ bucket, scale }) => {
          const sizeDp = nominalCellSizeDp(scene.cells)
          const drawableDir = drawableDirName(bucket, resourceQualifier)
          const fileName = previewDrawableFileName(scene.widgetName)
          return {
            widgetName: scene.widgetName,
            locale,
            resourceQualifier,
            bucket,
            scale,
            sizeDp,
            pixelSize: previewPixelSize(sizeDp, scale),
            drawableDir,
            fileName,
            absolutePath: join(PREVIEW_ASSET_DIR, drawableDir, fileName),
          }
        }),
      ),
  )
