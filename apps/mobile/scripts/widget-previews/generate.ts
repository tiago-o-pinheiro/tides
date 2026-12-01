import { rmSync, statSync } from 'node:fs'
import type { SupportedLocale } from '@tides/translations'
import { buildSkyPreviewHtml } from './build-sky-preview-html'
import { buildTodayPreviewHtml } from './build-today-preview-html'
import {
  PREVIEW_ASSET_DIR,
  previewAssetTargets,
  type PreviewAssetTarget,
} from './preview-asset-targets'
import { readWidgetFontDataUrl } from './preview-document'
import { SKY_PREVIEW_SCENE } from './preview-scenes'
import {
  resolveSkyPreviewContent,
  resolveTodayPreviewState,
  resolveTodayPreviewWord,
} from './resolve-preview-content'
import { findChromeBinary, rasterizePreview } from './rasterize-preview'

const htmlFor = (
  target: PreviewAssetTarget,
  locale: SupportedLocale,
  fontDataUrl: string,
): string =>
  target.widgetName === SKY_PREVIEW_SCENE.widgetName
    ? buildSkyPreviewHtml({
        content: resolveSkyPreviewContent(locale),
        sizeDp: target.sizeDp,
        fontDataUrl,
      })
    : buildTodayPreviewHtml({
        state: resolveTodayPreviewState(locale),
        word: resolveTodayPreviewWord(locale),
        sizeDp: target.sizeDp,
        fontDataUrl,
      })

const main = (): void => {
  const chromeBinary = findChromeBinary()
  const fontDataUrl = readWidgetFontDataUrl()
  const targets = previewAssetTargets()

  rmSync(PREVIEW_ASSET_DIR, { recursive: true, force: true })

  let totalBytes = 0
  for (const target of targets) {
    rasterizePreview({
      chromeBinary,
      html: htmlFor(target, target.locale, fontDataUrl),
      sizeDp: target.sizeDp,
      scale: target.scale,
      outputPath: target.absolutePath,
    })
    const { size } = statSync(target.absolutePath)
    totalBytes += size
    process.stdout.write(
      `${target.drawableDir}/${target.fileName}  ${target.pixelSize.width}×${target.pixelSize.height}  ${size} B\n`,
    )
  }

  process.stdout.write(`\n${targets.length} files, ${(totalBytes / 1024).toFixed(1)} KiB total\n`)
}

main()
