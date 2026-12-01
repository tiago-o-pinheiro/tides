import { colors, widget } from '@tides/styleguide'
import { fitWhisperType } from '../../src/modules/widget/fit-whisper-type'
import { skyWidgetRowChrome } from '../../src/modules/widget/components/sky-widget-row/sky-widget-row'
import type { WidgetContent } from '../../src/modules/widget/resolve-widget-content'
import { resolveWidgetSize } from '../../src/modules/widget/resolve-widget-size'
import { buildMoonSvg } from '../../src/modules/widget/svg/build-moon-svg'
import { toWidgetColor } from '../../src/modules/widget/svg/to-widget-color'
import type { PreviewSizeDp } from './preview-densities'
import { buildPreviewDocument, escapeHtml, WIDGET_TEXT_FONT_FAMILY } from './preview-document'

export type SkyPreviewHtmlInput = {
  content: WidgetContent
  sizeDp: PreviewSizeDp
  fontDataUrl: string
}

const ROW_VARIANT = 'medium'

export const buildSkyPreviewHtml = ({
  content,
  sizeDp,
  fontDataUrl,
}: SkyPreviewHtmlInput): string => {
  const size = resolveWidgetSize(sizeDp)
  if (size !== ROW_VARIANT) {
    throw new Error(
      `[widget-previews] The sky preview is a transcription of SkyWidgetRow, but ${sizeDp.width}×${sizeDp.height}dp resolves to the "${size}" layout. ` +
        'Regenerating at this size would ship a picker preview of a composition the widget never draws there — change the scene\'s declared cells back, or transcribe the layout this size actually uses.',
    )
  }
  if (content.text === null) {
    throw new Error(
      '[widget-previews] The sky preview scene resolved to no whisper. The picker would show a textless moon, which is the "app unopened for days" state, not a populated one.',
    )
  }

  const moonSize = widget.sky.glyphSize[ROW_VARIANT]
  const { markup, canvasSize } = buildMoonSvg({
    moon: content.moon,
    moonSize,
    glowMoodIdx: content.glowMoodIdx,
    southern: content.southern,
  })
  const overhang = (canvasSize - moonSize) / 2
  const whisper = content.text.whisper
  const type = fitWhisperType({
    width: sizeDp.width,
    height: sizeDp.height,
    chrome: skyWidgetRowChrome(ROW_VARIANT),
    budget: widget.whisper[ROW_VARIANT],
  })
  if (type === null) {
    throw new Error(
      `[widget-previews] ${sizeDp.width}×${sizeDp.height}dp cannot hold the whisper at the 15sp floor, so the widget would draw the moon alone there. Regenerating at this size would ship a picker preview of the textless state.`,
    )
  }

  const css =
    `.plate{width:${sizeDp.width}px;height:${sizeDp.height}px;` +
    `border-radius:${widget.previewCornerRadiusDp}px;overflow:hidden;` +
    `background:${toWidgetColor(colors.background.base, widget.surface.fillOpacity)};}` +
    '.row{width:100%;height:100%;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;}' +
    `.moon{width:${canvasSize}px;height:${canvasSize}px;` +
    `margin:${-overhang}px ${-overhang}px ${-overhang}px ${widget.sky.padding - overhang}px;}` +
    '.moon svg{display:block;}' +
    `.gap{width:${widget.sky.rowGap}px;height:1px;}` +
    '.column{flex:1 1 0%;min-width:0;display:flex;flex-direction:column;justify-content:center;' +
    `margin:${widget.sky.padding}px ${widget.sky.padding}px ${widget.sky.padding}px 0;}` +
    `.whisper{width:100%;text-align:left;font-family:'${WIDGET_TEXT_FONT_FAMILY}';` +
    `font-size:${type.fontSize}px;line-height:${type.lineHeight}px;` +
    `color:${toWidgetColor(colors.text.primary, widget.whisper.ink)};` +
    `display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${type.maxLines};overflow:hidden;}`

  const body =
    '<div class="plate"><div class="row">' +
    `<div class="moon">${markup}</div>` +
    '<div class="gap"></div>' +
    `<div class="column"><div class="whisper">${escapeHtml(whisper)}</div></div>` +
    '</div></div>'

  return buildPreviewDocument({ fontDataUrl, css, body })
}
