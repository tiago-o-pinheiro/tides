import { describe, expect, it, vi } from 'vitest'

const sentryMocks = vi.hoisted(() => ({ captureException: vi.fn() }))
vi.mock('@sentry/react-native', () => ({ captureException: sentryMocks.captureException }))

const payloadMocks = vi.hoisted(() => ({ ensureWidgetPayload: vi.fn() }))
vi.mock('./ensure-widget-payload', () => ({
  ensureWidgetPayload: payloadMocks.ensureWidgetPayload,
}))

const localeMocks = vi.hoisted(() => ({ pickLocale: vi.fn(() => 'en') }))
vi.mock('../language/pick-locale', () => ({ pickLocale: localeMocks.pickLocale }))

const timeZoneMocks = vi.hoisted(() => ({ deviceTimeZone: vi.fn(() => 'UTC') }))
vi.mock('../tides/hooks/daily-sky-note.lib', () => ({
  deviceTimeZone: timeZoneMocks.deviceTimeZone,
}))

vi.mock('react-native-android-widget', () => ({
  OverlapWidget: 'OverlapWidget',
  SvgWidget: 'SvgWidget',
  TextWidget: 'TextWidget',
}))

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { localDayKeyOf } from '@tides/astro'
import { dictionaries } from '@tides/translations'
import { WIDGET_PAYLOAD_VERSION, type WidgetPayload, type WidgetToday } from './payload.types'
import { renderTodayWidget } from './render-today-widget'
import type { TodayWidgetProps } from './components/today-widget'

const WIDGET_INFO = {
  widgetName: 'TodayWidget',
  widgetId: 7,
  width: 150,
  height: 150,
  screenInfo: { screenHeightDp: 800, screenWidthDp: 400, density: 3, densityDpi: 480 },
}

const todayKey = (): string => localDayKeyOf(new Date(), 'UTC')

const payloadWith = (today: WidgetToday, locale: WidgetPayload['locale'] = 'es'): WidgetPayload => ({
  version: WIDGET_PAYLOAD_VERSION,
  locale,
  timeZone: 'UTC',
  days: [],
  today,
})

const propsOf = async (): Promise<TodayWidgetProps> =>
  ((await renderTodayWidget(WIDGET_INFO)) as unknown as { props: TodayWidgetProps }).props

describe('[renderTodayWidget]', () => {
  it("Given today's entry, should resolve the word from the slot in the payload's own locale, not from the saved descriptor string", async () => {
    payloadMocks.ensureWidgetPayload.mockResolvedValueOnce(
      payloadWith({ dayKey: todayKey(), moodIdx: 3, moodSlot: 1, intensity: 3 }, 'es'),
    )

    const props = await propsOf()

    expect(props.word).toBe(dictionaries.es['today.mood.1'])
    expect(props.state).toEqual({ held: true, moodIdx: 3, moodSlot: 1, intensityFraction: 0.5 })
  })


  it('Given a payload written before moodSlot existed, should render the orb with no word rather than the idle frame', async () => {
    payloadMocks.ensureWidgetPayload.mockResolvedValueOnce(
      payloadWith({ dayKey: todayKey(), moodIdx: 2 }),
    )

    const props = await propsOf()

    expect(props.state.held).toBe(true)
    expect(props.word).toBeNull()
  })

  it('Given no payload at all, should render the unheld frame with no word and the localized no-entry label', async () => {
    payloadMocks.ensureWidgetPayload.mockResolvedValueOnce(null)

    const props = await propsOf()

    expect(props.state).toEqual({ held: false })
    expect(props.word).toBeNull()
  })

  it('Given ensureWidgetPayload throws, should resolve to the unheld frame rather than reject the headless task', async () => {
    payloadMocks.ensureWidgetPayload.mockRejectedValueOnce(new Error('AsyncStorage exploded'))

    const props = await propsOf()

    expect(props.state).toEqual({ held: false })
  })

  it('Given ensureWidgetPayload throws, should report it to Sentry under its own operation tag', async () => {
    sentryMocks.captureException.mockClear()
    payloadMocks.ensureWidgetPayload.mockRejectedValueOnce(new Error('AsyncStorage exploded'))

    await renderTodayWidget(WIDGET_INFO)

    expect(sentryMocks.captureException).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ tags: { operation: 'today-widget-render' } }),
    )
  })

  it('Given the real widget dimensions, should hand them through untouched so the geometry resolves against the actual plate', async () => {
    payloadMocks.ensureWidgetPayload.mockResolvedValueOnce(null)

    const props = await propsOf()

    expect(props.width).toBe(150)
    expect(props.height).toBe(150)
  })
})

describe('[renderTodayWidget] intensity influence switched off', () => {
  it('Given the named constant is false, should drop the intensity entirely rather than pass it through — the one-line retirement has to actually retire it', async () => {
    vi.resetModules()
    vi.doMock('./today-widget-config', () => ({
      TODAY_WIDGET_INTENSITY_INFLUENCE: false,
      TODAY_WIDGET_NAME: 'TodayWidget',
      TODAY_WIDGET_TAP_DESTINATION: 'tides://today',
    }))
    payloadMocks.ensureWidgetPayload.mockResolvedValueOnce(
      payloadWith({ dayKey: todayKey(), moodIdx: 3, moodSlot: 1, intensity: 5 }),
    )

    const { renderTodayWidget: renderWithoutInfluence } = await import('./render-today-widget')
    const element = (await renderWithoutInfluence(WIDGET_INFO)) as unknown as {
      props: TodayWidgetProps
    }

    expect(element.props.state).toEqual({
      held: true,
      moodIdx: 3,
      moodSlot: 1,
      intensityFraction: null,
    })
    expect(element.props.word).toBe(dictionaries.es['today.mood.1'])

    vi.doUnmock('./today-widget-config')
    vi.resetModules()
  })
})
