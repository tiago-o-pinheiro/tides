import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FONT_FAMILIES } from '@tides/styleguide'

const scriptDir = dirname(fileURLToPath(import.meta.url))

export const MOBILE_APP_ROOT = join(scriptDir, '..', '..')

export const WIDGET_TEXT_FONT_FAMILY = FONT_FAMILIES.primaryItalicLight

/**
 * The same file `app.json` hands to `react-native-android-widget`, so the
 * preview is set in the face the widget itself is drawn in. Named off the
 * family token rather than spelled out, so a font rename fails here instead of
 * silently rasterizing in a substitute face.
 */
export const widgetFontPath = (): string =>
  join(MOBILE_APP_ROOT, 'assets', 'fonts', 'widget', `${WIDGET_TEXT_FONT_FAMILY}.ttf`)

export const readWidgetFontDataUrl = (): string =>
  `data:font/ttf;base64,${readFileSync(widgetFontPath()).toString('base64')}`

export const escapeHtml = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export type PreviewDocumentInput = { fontDataUrl: string; css: string; body: string }

/**
 * Yoga sizes every box border-box and lets nothing shrink below its declared
 * size; CSS defaults the other way on both counts. Correcting them here is what
 * lets each composition below be a line-for-line transcription of the widget
 * component's own style objects rather than a re-derivation.
 */
export const buildPreviewDocument = ({ fontDataUrl, css, body }: PreviewDocumentInput): string =>
  '<!doctype html><html><head><meta charset="utf-8"><style>' +
  `@font-face{font-family:'${WIDGET_TEXT_FONT_FAMILY}';src:url(${fontDataUrl}) format('truetype');}` +
  'html,body{margin:0;padding:0;background:transparent;}' +
  '*{box-sizing:border-box;flex-shrink:0;}' +
  css +
  `</style></head><body>${body}</body></html>`
