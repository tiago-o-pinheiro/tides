const { withMainApplication } = require('@expo/config-plugins')

const PLUGIN_NAME = 'with-font-scale-layout-flag'
const IDEMPOTENCY_MARKER = 'enableFontScaleChangesUpdatingLayout'
const ANCHOR = 'loadReactNative(this)'

const OVERRIDE_BLOCK = `
    if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
      val newArchitectureFeatureFlags: com.facebook.react.internal.featureflags.ReactNativeFeatureFlagsProvider =
          when (com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.releaseLevel) {
            com.facebook.react.common.ReleaseLevel.EXPERIMENTAL ->
                com.facebook.react.internal.featureflags.ReactNativeFeatureFlagsOverrides_RNOSS_Experimental_Android()
            com.facebook.react.common.ReleaseLevel.CANARY ->
                com.facebook.react.internal.featureflags.ReactNativeFeatureFlagsOverrides_RNOSS_Canary_Android()
            com.facebook.react.common.ReleaseLevel.STABLE ->
                com.facebook.react.internal.featureflags.ReactNativeFeatureFlagsOverrides_RNOSS_Stable_Android(
                    true, true, true)
          }
      val featureFlagsReadBeforeOverride =
          com.facebook.react.internal.featureflags.ReactNativeFeatureFlags.dangerouslyForceOverride(
              object :
                  com.facebook.react.internal.featureflags.ReactNativeFeatureFlagsProvider by
                      newArchitectureFeatureFlags {
                override fun enableFontScaleChangesUpdatingLayout(): Boolean = true
              })
      if (featureFlagsReadBeforeOverride != null) {
        android.util.Log.w(
            "TidesFontScale",
            "Feature flags read before the font-scale layout override: " +
                featureFlagsReadBeforeOverride)
      }
    }`

const patchMainApplication = ({ language, contents }) => {
  if (language !== 'kt') {
    throw new Error(
      `[${PLUGIN_NAME}] MainApplication is "${language}", but this plugin only patches Kotlin. ` +
        'Without the patch, Android font-scale changes never re-measure text (RN SurfaceHandler.cpp ' +
        'skips dirtyMeasurableNodes while enableFontScaleChangesUpdatingLayout is false).',
    )
  }

  if (contents.includes(IDEMPOTENCY_MARKER)) {
    return contents
  }

  if (!contents.includes(ANCHOR)) {
    throw new Error(
      `[${PLUGIN_NAME}] Could not find "${ANCHOR}" in MainApplication.kt — the Expo template changed. ` +
        'Update this plugin before building: without it, RN leaves every cached text measurement in ' +
        'place when the OS font scale changes, so text paints at the new size inside boxes laid out ' +
        'for the old one.',
    )
  }

  return contents.replace(ANCHOR, `${ANCHOR}${OVERRIDE_BLOCK}`)
}

const withFontScaleLayoutFlag = (config) =>
  withMainApplication(config, (modConfig) => {
    modConfig.modResults.contents = patchMainApplication(modConfig.modResults)
    return modConfig
  })

module.exports = withFontScaleLayoutFlag
module.exports.patchMainApplication = patchMainApplication
