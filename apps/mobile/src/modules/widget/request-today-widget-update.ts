import * as Sentry from '@sentry/react-native'
import { Platform } from 'react-native'
import { requestWidgetUpdate } from 'react-native-android-widget'
import { renderTodayWidget } from './render-today-widget'
import { TODAY_WIDGET_NAME } from './today-widget-config'

/**
 * Android-only: there is no iOS Today widget target. Safe to call
 * unconditionally from cross-platform code.
 */
export const requestTodayWidgetUpdate = async (): Promise<void> => {
  if (Platform.OS !== 'android') return

  try {
    await requestWidgetUpdate({
      widgetName: TODAY_WIDGET_NAME,
      renderWidget: (widgetInfo) => renderTodayWidget(widgetInfo),
    })
  } catch (error) {
    Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
      tags: { operation: 'today-widget-request-update' },
    })
  }
}
