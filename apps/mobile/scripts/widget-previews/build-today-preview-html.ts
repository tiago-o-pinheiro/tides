import { colors, widget } from '@tides/styleguide'
import { fitDescriptorFontSize } from '../../src/modules/widget/fit-descriptor-font-size'
import type { TodayWidgetState } from '../../src/modules/widget/resolve-today-widget-state'
import { buildTodayOrbSvg } from '../../src/modules/widget/svg/build-today-orb-svg'
import { toWidgetColor } from '../../src/modules/widget/svg/to-widget-color'
import { resolveTodayWidgetGeometry } from '../../src/modules/widget/today-widget-geometry'
import type { PreviewSizeDp } from './preview-densities'
import { buildPreviewDocument, escapeHtml, WIDGET_TEXT_FONT_FAMILY } from './preview-document'

export type TodayPreviewHtmlInput = {
  state: TodayWidgetState
  word: string
  sizeDp: PreviewSizeDp
  fontDataUrl: string
}

export const buildTodayPreviewHtml = ({
  state,
  word,
  sizeDp,
  fontDataUrl,
}: TodayPreviewHtmlInput): string => {
  if (!state.held) {
    throw new Error(
      '[widget-previews] The today preview scene resolved to the unheld frame. The picker would show an empty orb and no word, which answers nothing about what the widget is for.',
    )
  }

  const geometry = resolveTodayWidgetGeometry(sizeDp.width, sizeDp.height)
  if (geometry === null) {
    throw new Error(
      `[widget-previews] The today preview was asked for a ${sizeDp.width}x${sizeDp.height}dp cell, which resolves to no geometry. Preview sizes are fixed and positive; this one is not.`,
    )
  }

  const orbSvg = buildTodayOrbSvg({
    moodIdx: state.moodIdx,
    intensityFraction: state.intensityFraction,
  })

  const css =
    `.plate{position:relative;width:${sizeDp.width}px;height:${sizeDp.height}px;` +
    `border-radius:${widget.previewCornerRadiusDp}px;overflow:hidden;` +
    `background:${toWidgetColor(colors.background.base, widget.surface.fillOpacity)};}` +
    `.orb{position:absolute;left:${geometry.orbCanvasLeft}px;top:${geometry.orbCanvasTop}px;` +
    `width:${geometry.orbCanvasSize}px;height:${geometry.orbCanvasSize}px;}` +
    '.orb svg{display:block;}' +
    `.word{position:absolute;left:0;top:${geometry.descriptorTop}px;width:${sizeDp.width}px;` +
    `height:${geometry.descriptorHeight}px;padding-left:${geometry.descriptorGutter}px;` +
    `padding-right:${geometry.descriptorGutter}px;text-align:center;` +
    `font-family:'${WIDGET_TEXT_FONT_FAMILY}';` +
    `font-size:${fitDescriptorFontSize(word, geometry.descriptorAvailableWidth)}px;` +
    `line-height:${widget.today.descriptorType.lineHeight}px;` +
    `color:${toWidgetColor(colors.text.primary, widget.today.descriptorInk)};` +
    'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'

  const body =
    `<div class="plate"><div class="orb">${orbSvg}</div>` +
    `<div class="word">${escapeHtml(word)}</div></div>`

  return buildPreviewDocument({ fontDataUrl, css, body })
}
