const { withMainActivity, withMainApplication } = require('@expo/config-plugins')

const PLUGIN_NAME = 'with-android-theme-preference'
const THEME_PREFERENCE_FILE_NAME = 'tides-theme-preference'
const APPLICATION_ANCHOR = 'super.onCreate()'
const ACTIVITY_ANCHOR = 'class MainActivity : ReactActivity() {'
const APPLICATION_BLOCK_BEGIN = '    // @generated begin tides-theme-preference'
const APPLICATION_BLOCK_END = '    // @generated end tides-theme-preference'
const GENERATED_APPLICATION_BLOCK = /\n {4}\/\/ @generated begin tides-theme-preference\n[\s\S]*?\n {4}\/\/ @generated end tides-theme-preference/
const UNMARKED_APPLICATION_BLOCK =
  /\n {4}val tidesThemePreference = runCatching \{\n[\s\S]*?\n {4}\}\.getOrNull\(\) \?: "[a-z]*"\n {4}when \(tidesThemePreference\) \{\n[\s\S]*?\n {4}\}/
const ACTIVITY_MARKER = 'isAppearanceLightNavigationBars'

const nightModeBlock = (defaultTheme) => `
${APPLICATION_BLOCK_BEGIN}
    val tidesThemePreference = runCatching {
      java.io.File(filesDir, "${THEME_PREFERENCE_FILE_NAME}").takeIf { it.exists() }?.readText()?.trim()
    }.getOrNull() ?: "${defaultTheme ?? ''}"
    when (tidesThemePreference) {
      "light" -> androidx.appcompat.app.AppCompatDelegate.setDefaultNightMode(androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_NO)
      "dark" -> androidx.appcompat.app.AppCompatDelegate.setDefaultNightMode(androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_YES)
    }
${APPLICATION_BLOCK_END}`

const NAVIGATION_BAR_BLOCK = `
  override fun onConfigurationChanged(newConfig: android.content.res.Configuration) {
    super.onConfigurationChanged(newConfig)
    val pinnedNightMode = androidx.appcompat.app.AppCompatDelegate.getDefaultNightMode()
    if (pinnedNightMode != androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_NO &&
        pinnedNightMode != androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_YES) return
    val isNight = (newConfig.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) ==
        android.content.res.Configuration.UI_MODE_NIGHT_YES
    androidx.core.view.WindowInsetsControllerCompat(window, window.decorView)
        .isAppearanceLightNavigationBars = !isNight
  }
`

const requireKotlin = (language, file) => {
  if (language !== 'kt') {
    throw new Error(
      `[${PLUGIN_NAME}] ${file} is "${language}", but this plugin only patches Kotlin. ` +
        'Without the patch, a chosen theme cannot reach the Android system bars.',
    )
  }
}

const requireAnchor = (contents, anchor, file) => {
  if (!contents.includes(anchor)) {
    throw new Error(
      `[${PLUGIN_NAME}] Could not find "${anchor}" in ${file} — the Expo template changed. ` +
        'Update this plugin before building.',
    )
  }
}

const patchMainApplication = ({ language, contents }, defaultTheme) => {
  requireKotlin(language, 'MainApplication')
  const unpatched = contents.replace(GENERATED_APPLICATION_BLOCK, '').replace(UNMARKED_APPLICATION_BLOCK, '')
  requireAnchor(unpatched, APPLICATION_ANCHOR, 'MainApplication.kt')
  return unpatched.replace(APPLICATION_ANCHOR, `${APPLICATION_ANCHOR}${nightModeBlock(defaultTheme)}`)
}

const patchMainActivity = ({ language, contents }) => {
  requireKotlin(language, 'MainActivity')
  if (contents.includes(ACTIVITY_MARKER)) return contents
  requireAnchor(contents, ACTIVITY_ANCHOR, 'MainActivity.kt')
  return contents.replace(ACTIVITY_ANCHOR, `${ACTIVITY_ANCHOR}${NAVIGATION_BAR_BLOCK}`)
}

const withAndroidThemePreference = (config, { defaultTheme = null } = {}) => {
  const withApplication = withMainApplication(config, (modConfig) => {
    modConfig.modResults.contents = patchMainApplication(modConfig.modResults, defaultTheme)
    return modConfig
  })
  return withMainActivity(withApplication, (modConfig) => {
    modConfig.modResults.contents = patchMainActivity(modConfig.modResults)
    return modConfig
  })
}

module.exports = withAndroidThemePreference
module.exports.patchMainApplication = patchMainApplication
module.exports.patchMainActivity = patchMainActivity
module.exports.THEME_PREFERENCE_FILE_NAME = THEME_PREFERENCE_FILE_NAME
