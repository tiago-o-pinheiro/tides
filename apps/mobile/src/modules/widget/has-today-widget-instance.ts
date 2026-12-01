import { Platform } from 'react-native'
import { getWidgetInfo } from 'react-native-android-widget'
import { TODAY_WIDGET_NAME } from './today-widget-config'

export const hasTodayWidgetInstance = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return false
  try {
    const widgets = await getWidgetInfo(TODAY_WIDGET_NAME)
    return widgets.length > 0
  } catch {
    return true
  }
}
