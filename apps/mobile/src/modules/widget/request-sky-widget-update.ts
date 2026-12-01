import { ExtensionStorage } from '@bacons/apple-targets'
import * as Sentry from '@sentry/react-native'
import { Platform, PixelRatio } from 'react-native'
import { requestWidgetUpdate } from 'react-native-android-widget'
import { renderSkyWidget } from './render-sky-widget'
import { SKY_WIDGET_NAME } from './sky-widget-config'

/**
 * The one function that must be called to force the widget to redraw —
 * on app foreground and on entry commit/edit/delete. Safe to call
 * unconditionally from cross-platform code on both platforms.
 */
export const requestSkyWidgetUpdate = async (): Promise<void> => {
  if (Platform.OS === 'ios') {
    try {
      ExtensionStorage.reloadWidget(SKY_WIDGET_NAME)
    } catch (error) {
      Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
        tags: { operation: 'sky-widget-request-update' },
      })
    }
    return
  }

  if (Platform.OS !== 'android') return

  try {
    const fontScale = PixelRatio.getFontScale()
    await requestWidgetUpdate({
      widgetName: SKY_WIDGET_NAME,
      renderWidget: (widgetInfo) => renderSkyWidget(widgetInfo, fontScale),
    })
  } catch (error) {
    Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
      tags: { operation: 'sky-widget-request-update' },
    })
  }
}
