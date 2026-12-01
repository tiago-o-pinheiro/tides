const { withAndroidStyles, AndroidConfig } = require('@expo/config-plugins')

const PLUGIN_NAME = 'with-android-text-bounds-fix'

// On API 35+ (Android 15), platform TextView paints using visual glyph bounds
// (useBoundsForWidth=true) instead of advance widths once the app targets SDK 35+.
// React Native's own text measurement (TextLayoutManager.kt, ceil(Layout.getDesiredWidth))
// never adopted that mode, so paint and measure disagree: exact-fit single-line text
// (tab labels, QuietAction, any shrink-wrapped string without numberOfLines) can wrap
// a word past the measured box and get clipped invisibly, with no ellipsis.
// Upstream: facebook/react-native#53286, fixed by #54721, first shipped in RN 0.84.0 —
// this workaround becomes unnecessary once the app upgrades past that. Do not delete it
// on a 0.84 bump without verifying on-device first: facebook/react-native#56402 reports
// a partial regression in RN 0.85.0. Forcing useBoundsForWidth=false app-wide restores
// advance-based painting, i.e. the behaviour every API ≤34 device already has.
const TEXT_VIEW_STYLE_GROUP = { name: 'Widget.App.TextView', parent: 'android:Widget.TextView' }
const USE_BOUNDS_FOR_WIDTH_ATTR = 'android:useBoundsForWidth'
const USE_BOUNDS_FOR_WIDTH_TARGET_API = '34'
const TEXT_VIEW_STYLE_ATTR = 'android:textViewStyle'
const TEXT_VIEW_STYLE_REF = '@style/Widget.App.TextView'

const patchStylesXml = (xml) => {
  const appThemeGroup = AndroidConfig.Styles.getAppThemeGroup()
  const existingAppTheme = AndroidConfig.Styles.getStyleParent(xml, appThemeGroup)

  if (!existingAppTheme) {
    throw new Error(
      `[${PLUGIN_NAME}] Could not find the "AppTheme" style in styles.xml — the Expo template changed. ` +
        'Without it, this plugin cannot register the useBoundsForWidth=false TextView default, and ' +
        'exact-fit text (tab labels, QuietAction) silently loses its last word on Android 15+.',
    )
  }

  const withTextViewStyleGroup = AndroidConfig.Styles.setStylesItem({
    xml,
    parent: TEXT_VIEW_STYLE_GROUP,
    item: AndroidConfig.Resources.buildResourceItem({
      name: USE_BOUNDS_FOR_WIDTH_ATTR,
      value: 'false',
      targetApi: USE_BOUNDS_FOR_WIDTH_TARGET_API,
    }),
  })

  return AndroidConfig.Styles.setStylesItem({
    xml: withTextViewStyleGroup,
    parent: appThemeGroup,
    item: AndroidConfig.Resources.buildResourceItem({
      name: TEXT_VIEW_STYLE_ATTR,
      value: TEXT_VIEW_STYLE_REF,
    }),
  })
}

const withAndroidTextBoundsFix = (config) =>
  withAndroidStyles(config, (modConfig) => {
    modConfig.modResults = patchStylesXml(modConfig.modResults)
    return modConfig
  })

module.exports = withAndroidTextBoundsFix
module.exports.patchStylesXml = patchStylesXml
