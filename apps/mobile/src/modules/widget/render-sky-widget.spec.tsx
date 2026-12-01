import { describe, expect, it, vi } from 'vitest'

const sentryMocks = vi.hoisted(() => ({ captureException: vi.fn() }))
vi.mock('@sentry/react-native', () => ({ captureException: sentryMocks.captureException }))

const ensureWidgetPayloadMocks = vi.hoisted(() => ({ ensureWidgetPayload: vi.fn() }))
vi.mock('./ensure-widget-payload', () => ({ ensureWidgetPayload: ensureWidgetPayloadMocks.ensureWidgetPayload }))

const pickLocaleMocks = vi.hoisted(() => ({ pickLocale: vi.fn(() => 'en') }))
vi.mock('../language/pick-locale', () => ({ pickLocale: pickLocaleMocks.pickLocale }))

vi.mock('react-native-android-widget', () => ({
  FlexWidget: 'FlexWidget',
  TextWidget: 'TextWidget',
  SvgWidget: 'SvgWidget',
  OverlapWidget: 'OverlapWidget',
}))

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

import { widget } from '@tides/styleguide'
import { WIDGET_PAYLOAD_VERSION, type WidgetPayload } from './payload.types'
import { renderSkyWidget } from './render-sky-widget'

const WIDGET_INFO = {
  widgetName: 'SkyWidget',
  widgetId: 1,
  width: 130,
  height: 130,
  screenInfo: { screenHeightDp: 800, screenWidthDp: 400, density: 3, densityDpi: 480 },
}

describe('[renderSkyWidget]', () => {
  it("Given ensureWidgetPayload throws, should never rethrow — it resolves to the textless SkyWidget element", async () => {
    ensureWidgetPayloadMocks.ensureWidgetPayload.mockRejectedValueOnce(new Error('AsyncStorage exploded'))

    const element = await renderSkyWidget(WIDGET_INFO)

    expect(element).toBeDefined()
    expect((element as { props: { content: unknown } }).props.content).toEqual({
      moon: { known: false },
      text: null,
      glowMoodIdx: null,
      southern: false,
    })
  })

  it('Given ensureWidgetPayload throws, should report the failure to Sentry with the render operation tag', async () => {
    sentryMocks.captureException.mockClear()
    ensureWidgetPayloadMocks.ensureWidgetPayload.mockRejectedValueOnce(new Error('AsyncStorage exploded'))

    await renderSkyWidget(WIDGET_INFO)

    expect(sentryMocks.captureException).toHaveBeenCalledTimes(1)
    expect(sentryMocks.captureException).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ tags: { operation: 'sky-widget-render' } }),
    )
  })

  it('Given a healthy payload read, should resolve to the SkyWidget element sized from the real widgetInfo dimensions', async () => {
    const payload: WidgetPayload = {
      version: WIDGET_PAYLOAD_VERSION,
      locale: 'es',
      timeZone: 'UTC',
      days: [],
      today: null,
    }
    ensureWidgetPayloadMocks.ensureWidgetPayload.mockResolvedValueOnce(payload)

    const element = await renderSkyWidget(WIDGET_INFO)

    const props = (
      element as { props: { size: string; locale: string; width: number; height: number } }
    ).props
    expect(props.size).toBe('small')
    expect(props.locale).toBe('es')
    expect(props.width).toBe(130)
    expect(props.height).toBe(130)
  })

  it('Given the whisper gate reads both axes, should hand the composition the reported height as well as the width', async () => {
    ensureWidgetPayloadMocks.ensureWidgetPayload.mockRejectedValueOnce(new Error('AsyncStorage exploded'))

    const element = await renderSkyWidget({ ...WIDGET_INFO, width: 250, height: 180 })

    const props = (element as { props: { width: number; height: number } }).props
    expect(props.width).toBe(250)
    expect(props.height).toBe(180)
  })

  it('Given no payload exists yet (pre-auth), should fall back to the device locale rather than assume English', async () => {
    ensureWidgetPayloadMocks.ensureWidgetPayload.mockResolvedValueOnce(null)

    await renderSkyWidget(WIDGET_INFO)

    expect(pickLocaleMocks.pickLocale).toHaveBeenCalled()
  })

  it('Given no explicit font scale, should pass an unscaled whisper range', async () => {
    ensureWidgetPayloadMocks.ensureWidgetPayload.mockResolvedValueOnce(null)

    const element = await renderSkyWidget(WIDGET_INFO)

    expect((element as { props: { fontScale: number } }).props.fontScale).toBe(1)
  })

  it('Given a font scale past the ceiling, should clamp it rather than let the whisper grow without bound', async () => {
    ensureWidgetPayloadMocks.ensureWidgetPayload.mockResolvedValueOnce(null)

    const element = await renderSkyWidget(WIDGET_INFO, 1.6)

    expect((element as { props: { fontScale: number } }).props.fontScale).toBe(
      widget.fontScaleCeiling,
    )
  })

  it('Given no payload exists yet (pre-auth), should still draw a real, known moon rather than the dark unknown ring', async () => {
    ensureWidgetPayloadMocks.ensureWidgetPayload.mockResolvedValueOnce(null)

    const element = await renderSkyWidget(WIDGET_INFO)

    const content = (element as { props: { content: { moon: { known: boolean } } } }).props.content
    expect(content.moon.known).toBe(true)
  })
})
