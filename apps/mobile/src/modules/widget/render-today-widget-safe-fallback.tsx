import { FlexWidget, type WidgetRepresentation } from 'react-native-android-widget'
import { darkColors as colors, widget } from '@tides/styleguide'
import { TODAY_WIDGET_TAP_DESTINATION } from './today-widget-config'

// Deliberately holds no SvgWidget and no toWidgetColor/splitColorAlpha call: those are
// the two things known to throw (see tides-widget-task-handler.ts), so this element must
// stay free of them to guarantee it renders when they don't.
export const renderTodayWidgetSafeFallback = (): WidgetRepresentation => (
  <FlexWidget
    clickAction="OPEN_URI"
    clickActionData={{ uri: TODAY_WIDGET_TAP_DESTINATION }}
    style={{
      width: 'match_parent',
      height: 'match_parent',
      backgroundColor: colors.background.base,
      borderRadius: widget.cornerRadiusFallbackDp,
    }}
  />
)
