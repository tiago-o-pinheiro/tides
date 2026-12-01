import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-svg', () => ({
  default: () => null,
  Circle: () => null,
  Defs: () => null,
  Mask: () => null,
  Path: () => null,
  RadialGradient: () => null,
  Rect: () => null,
  Stop: () => null,
}))

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

vi.mock('react-native-android-widget', () => ({
  FlexWidget: 'FlexWidget',
  TextWidget: 'TextWidget',
  SvgWidget: 'SvgWidget',
  OverlapWidget: 'OverlapWidget',
}))

import { colors, widget } from '@tides/styleguide'
import { skyWidgetRowChrome } from '../../src/modules/widget/components/sky-widget-row/sky-widget-row'
import { fitDescriptorFontSize } from '../../src/modules/widget/fit-descriptor-font-size'
import { fitWhisperType } from '../../src/modules/widget/fit-whisper-type'
import { buildMoonSvg } from '../../src/modules/widget/svg/build-moon-svg'
import { buildTodayOrbSvg } from '../../src/modules/widget/svg/build-today-orb-svg'
import { toWidgetColor } from '../../src/modules/widget/svg/to-widget-color'
import { resolveTodayWidgetGeometry } from '../../src/modules/widget/today-widget-geometry'
import { buildSkyPreviewHtml } from './build-sky-preview-html'
import { buildTodayPreviewHtml } from './build-today-preview-html'
import { WIDGET_TEXT_FONT_FAMILY } from './preview-document'
import { resolveSkyPreviewContent, resolveTodayPreviewState, resolveTodayPreviewWord } from './resolve-preview-content'

const FONT_DATA_URL = 'data:font/ttf;base64,AAAA'
const SKY_SIZE = { width: 250, height: 110 }
const TODAY_SIZE = { width: 110, height: 110 }

const skyHtml = (size = SKY_SIZE) =>
  buildSkyPreviewHtml({
    content: resolveSkyPreviewContent('en'),
    sizeDp: size,
    fontDataUrl: FONT_DATA_URL,
  })

const todayHtml = () =>
  buildTodayPreviewHtml({
    state: resolveTodayPreviewState('en'),
    word: resolveTodayPreviewWord('en'),
    sizeDp: TODAY_SIZE,
    fontDataUrl: FONT_DATA_URL,
  })

describe('[build-sky-preview-html]', () => {
  it('Given the sky scene, should embed the moon markup the shipped builder produces, not a redrawn one', () => {
    const { markup, canvasSize } = buildMoonSvg({
      moon: { known: true, illumination: 0.62, waxing: true },
      moonSize: widget.sky.glyphSize.medium,
      glowMoodIdx: null,
      southern: false,
    })

    expect(skyHtml()).toContain(markup)
    expect(skyHtml()).toContain(`width:${canvasSize}px;height:${canvasSize}px`)
  })

  it('Given the sky scene, should negative-margin the moon canvas exactly as SkyWidgetMoon does — the plate inset on the leading edge, the bare overhang on the other three', () => {
    const { canvasSize } = buildMoonSvg({
      moon: { known: true, illumination: 0.62, waxing: true },
      moonSize: widget.sky.glyphSize.medium,
      glowMoodIdx: null,
      southern: false,
    })
    const overhang = (canvasSize - widget.sky.glyphSize.medium) / 2

    expect(skyHtml()).toContain(
      `margin:${-overhang}px ${-overhang}px ${-overhang}px ${widget.sky.padding - overhang}px`,
    )
  })

  it('Given the sky scene, should size the whisper through the shipped fitter rather than a fixed size', () => {
    const type = fitWhisperType({
      width: SKY_SIZE.width,
      height: SKY_SIZE.height,
      chrome: skyWidgetRowChrome('medium'),
      budget: widget.whisper.medium,
    })

    expect(skyHtml()).toContain(`font-size:${type!.fontSize}px;line-height:${type!.lineHeight}px`)
    expect(skyHtml()).toContain(`-webkit-line-clamp:${type!.maxLines}`)
  })

  it('Given the sky scene, should paint the plate from the surface tokens and clip it to the system radius', () => {
    const html = skyHtml()

    expect(html).toContain(
      `background:${toWidgetColor(colors.background.base, widget.surface.fillOpacity)}`,
    )
    expect(html).toContain(`border-radius:${widget.previewCornerRadiusDp}px`)
    expect(html).toContain('overflow:hidden')
  })

  it('Given the sky scene, should lay the row out from the sky tokens rather than transcribed numbers', () => {
    const html = skyHtml()

    expect(html).toContain(
      `margin:${widget.sky.padding}px ${widget.sky.padding}px ${widget.sky.padding}px 0`,
    )
    expect(html).toContain(`width:${widget.sky.rowGap}px;height:1px`)
    expect(html).toContain(`color:${toWidgetColor(colors.text.primary, widget.whisper.ink)}`)
  })

  it('Given the row carries the inset on its children, should leave the transcription unpadded exactly as the widget is — CSS would still draw the overhang a padded ViewGroup clips away, so a padded row here reads correct and ships a raster the device cannot match', () => {
    const row = skyHtml().slice(skyHtml().indexOf('.row{')).split('}')[0]

    expect(row).not.toContain('padding')
  })

  it('Given the sky scene, should set the whisper in the widget font family', () => {
    expect(skyHtml()).toContain(`@font-face{font-family:'${WIDGET_TEXT_FONT_FAMILY}'`)
    expect(skyHtml()).toContain(`font-family:'${WIDGET_TEXT_FONT_FAMILY}'`)
  })

  it('Given a size that no longer resolves to the row layout, should throw rather than ship a wrong composition', () => {
    expect(() => skyHtml({ width: 110, height: 110 })).toThrow(/resolves to the "small" layout/)
  })

  it('Given content with no whisper, should throw rather than ship the textless fallback as the shelf image', () => {
    const content = resolveSkyPreviewContent('en')

    expect(() =>
      buildSkyPreviewHtml({
        content: { ...content, text: null },
        sizeDp: SKY_SIZE,
        fontDataUrl: FONT_DATA_URL,
      }),
    ).toThrow(/no whisper/)
  })
})

describe('[build-today-preview-html]', () => {
  it('Given the today scene, should embed the orb the shipped builder produces at full opacity and the base diameter', () => {
    expect(todayHtml()).toContain(buildTodayOrbSvg({ moodIdx: 2, intensityFraction: null }))
    expect(todayHtml()).toContain('<g opacity="1">')
  })

  it('Given the today scene, should place the orb and the word from the shipped geometry', () => {
    const geometry = resolveTodayWidgetGeometry(TODAY_SIZE.width, TODAY_SIZE.height)!
    const html = todayHtml()

    expect(html).toContain(`left:${geometry.orbCanvasLeft}px;top:${geometry.orbCanvasTop}px`)
    expect(html).toContain(`width:${geometry.orbCanvasSize}px;height:${geometry.orbCanvasSize}px`)
    expect(html).toContain(`top:${geometry.descriptorTop}px`)
    expect(html).toContain(`height:${geometry.descriptorHeight}px`)
    expect(html).toContain(`padding-left:${geometry.descriptorGutter}px`)
  })

  it('Given the today scene, should size the word through the shipped fitter', () => {
    const geometry = resolveTodayWidgetGeometry(TODAY_SIZE.width, TODAY_SIZE.height)!

    expect(todayHtml()).toContain(
      `font-size:${fitDescriptorFontSize('okay', geometry.descriptorAvailableWidth)}px`,
    )
  })

  it('Given the today scene, should ink the word from the descriptor tokens', () => {
    expect(todayHtml()).toContain(
      `color:${toWidgetColor(colors.text.primary, widget.today.descriptorInk)}`,
    )
    expect(todayHtml()).toContain(`line-height:${widget.today.descriptorType.lineHeight}px`)
  })

  it('Given the today scene, should render the shipped mood word', () => {
    expect(todayHtml()).toContain('>okay</div>')
  })

  it('Given an unheld state, should throw rather than ship an empty orb as the shelf image', () => {
    expect(() =>
      buildTodayPreviewHtml({
        state: { held: false },
        word: 'okay',
        sizeDp: TODAY_SIZE,
        fontDataUrl: FONT_DATA_URL,
      }),
    ).toThrow(/unheld frame/)
  })
})
