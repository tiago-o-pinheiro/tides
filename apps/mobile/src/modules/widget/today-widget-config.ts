import { SKY_WIDGET_TAP_DESTINATION } from './sky-widget-config'

/**
 * Mirrored in app.json's `react-native-android-widget` plugin config
 * (`widgets[].name`) and in the `with-android-widget-strings` plugin params —
 * app.json is static JSON and cannot import this constant, so the three must
 * be kept in sync by hand.
 */
export const TODAY_WIDGET_NAME = 'TodayWidget'

/**
 * Tiago's ruling, 2026-08-09: the whole widget opens Today at rest, not the
 * entry flow. Declared as its own constant so a later move to an entry-flow
 * deep link is this one line, not a hunt through the render tree.
 */
export const TODAY_WIDGET_TAP_DESTINATION: string = SKY_WIDGET_TAP_DESTINATION

/**
 * Diameter and layer opacity follow the entry's intensity. Named and exported
 * so the influence can be retired in one line without touching geometry.
 */
export const TODAY_WIDGET_INTENSITY_INFLUENCE = true
