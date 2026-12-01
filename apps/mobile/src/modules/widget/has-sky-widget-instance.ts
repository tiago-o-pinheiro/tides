import { Platform } from 'react-native'
import { getWidgetInfo } from 'react-native-android-widget'
import { SKY_WIDGET_NAME } from './sky-widget-config'

export const hasSkyWidgetInstance = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return true
  try {
    const widgets = await getWidgetInfo(SKY_WIDGET_NAME)
    return widgets.length > 0
  } catch {
    return true
  }
}
