import * as Sentry from '@sentry/react-native'
import { localDayKeyOf } from '@tides/astro'
import type { WidgetInfo, WidgetRepresentation } from 'react-native-android-widget'
import { pickLocale } from '../language/pick-locale'
import { deviceTimeZone } from '../tides/hooks/daily-sky-note.lib'
import { SkyWidget } from './components/sky-widget'
import { ensureWidgetPayload } from './ensure-widget-payload'
import type { WidgetPayload } from './payload.types'
import { resolveWidgetContent } from './resolve-widget-content'
import { clampWidgetFontScale } from './resolve-widget-font-scale'
import { resolveWidgetSize } from './resolve-widget-size'

export const renderSkyWidget = async (
  widgetInfo: WidgetInfo,
  rawFontScale: number = 1,
): Promise<WidgetRepresentation> => {
  let payload: WidgetPayload | null = null
  try {
    const size = resolveWidgetSize({ width: widgetInfo.width, height: widgetInfo.height })
    payload = await ensureWidgetPayload()
    const now = new Date()
    const timeZone = deviceTimeZone()
    const renderDayKey = localDayKeyOf(now, timeZone)
    const content = resolveWidgetContent({
      payload,
      renderDayKey,
      localHour: now.getHours(),
      now,
    })

    return (
      <SkyWidget
        content={content}
        size={size}
        width={widgetInfo.width}
        height={widgetInfo.height}
        locale={payload?.locale ?? pickLocale()}
        fontScale={clampWidgetFontScale(rawFontScale)}
      />
    )
  } catch (error) {
    Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
      tags: { operation: 'sky-widget-render' },
    })

    return (
      <SkyWidget
        content={{ moon: { known: false }, text: null, glowMoodIdx: null, southern: false }}
        size={resolveWidgetSize({ width: widgetInfo.width, height: widgetInfo.height })}
        width={widgetInfo.width}
        height={widgetInfo.height}
        locale={payload?.locale ?? pickLocale()}
        fontScale={1}
      />
    )
  }
}
