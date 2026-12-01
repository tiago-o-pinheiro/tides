import * as Sentry from '@sentry/react-native'
import { localDayKeyOf } from '@tides/astro'
import { translate, type SupportedLocale } from '@tides/translations'
import type { WidgetInfo, WidgetRepresentation } from 'react-native-android-widget'
import { pickLocale } from '../language/pick-locale'
import { deviceTimeZone } from '../tides/hooks/daily-sky-note.lib'
import { MOOD_WORD_KEYS } from '../tides/tides.layout'
import { buildTodayWidgetA11yLabel } from './a11y/build-today-widget-a11y-label'
import { TodayWidget } from './components/today-widget'
import { ensureWidgetPayload } from './ensure-widget-payload'
import type { WidgetPayload } from './payload.types'
import { resolveTodayWidgetState, type TodayWidgetState } from './resolve-today-widget-state'
import { TODAY_WIDGET_INTENSITY_INFLUENCE } from './today-widget-config'

const wordFor = (state: TodayWidgetState, locale: SupportedLocale): string | null => {
  if (!state.held || state.moodSlot === null) return null
  const key = MOOD_WORD_KEYS[state.moodSlot]
  return key === undefined ? null : translate({ id: key }, locale)
}

const withIntensityInfluence = (state: TodayWidgetState): TodayWidgetState =>
  state.held && !TODAY_WIDGET_INTENSITY_INFLUENCE
    ? { ...state, intensityFraction: null }
    : state

export const renderTodayWidget = async (widgetInfo: WidgetInfo): Promise<WidgetRepresentation> => {
  let payload: WidgetPayload | null = null
  try {
    payload = await ensureWidgetPayload()
    const renderDayKey = localDayKeyOf(new Date(), deviceTimeZone())
    const state = withIntensityInfluence(resolveTodayWidgetState({ payload, renderDayKey }))
    const locale = payload?.locale ?? pickLocale()
    const word = wordFor(state, locale)

    return (
      <TodayWidget
        state={state}
        word={word}
        width={widgetInfo.width}
        height={widgetInfo.height}
        accessibilityLabel={buildTodayWidgetA11yLabel(word, state.held, locale)}
      />
    )
  } catch (error) {
    Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
      tags: { operation: 'today-widget-render' },
    })

    const locale = payload?.locale ?? pickLocale()
    return (
      <TodayWidget
        state={{ held: false }}
        word={null}
        width={widgetInfo.width}
        height={widgetInfo.height}
        accessibilityLabel={buildTodayWidgetA11yLabel(null, false, locale)}
      />
    )
  }
}
