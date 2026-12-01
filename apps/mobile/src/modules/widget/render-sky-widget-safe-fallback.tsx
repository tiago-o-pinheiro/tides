import { FlexWidget, type WidgetRepresentation } from 'react-native-android-widget'
import { darkColors as colors, widget } from '@tides/styleguide'
import { SKY_WIDGET_TAP_DESTINATION } from './sky-widget-config'

// Deliberately holds no SvgWidget and no toWidgetColor/splitColorAlpha call: those are
// the two things known to throw (see tides-widget-task-handler.ts), so this element must
// stay free of them to guarantee it renders when they don't. That is also why the plate
// is the opaque base rather than the 90% fill — the alpha would need the parser.
export const renderSkyWidgetSafeFallback = (): WidgetRepresentation => (
  <FlexWidget
    clickAction="OPEN_URI"
    clickActionData={{ uri: SKY_WIDGET_TAP_DESTINATION }}
    style={{
      width: 'match_parent',
      height: 'match_parent',
      backgroundColor: colors.background.base,
      borderRadius: widget.cornerRadiusFallbackDp,
    }}
  />
)
