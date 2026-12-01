/**
 * Mirrored in app.json's `react-native-android-widget` plugin config
 * (`widgets[0].name`) and in `plugins/with-android-widget-strings.js`'s
 * `widgetName` param — app.json is static JSON and cannot import this
 * constant, so the three must be kept in sync by hand.
 */
export const SKY_WIDGET_NAME = 'SkyWidget'

export const SKY_WIDGET_TAP_DESTINATION = 'tides://today'

/**
 * Mirrored in app.json's `ios.entitlements` and
 * `targets/sky-widget/expo-target.config.js` — those are static JSON/JS and
 * cannot import this constant, so the three must be kept in sync by hand.
 */
export const SKY_WIDGET_APP_GROUP = 'group.com.tidesmobile.app'
