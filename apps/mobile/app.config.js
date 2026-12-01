const isLightBuildDefault = process.env.EXPO_PUBLIC_TIDES_THEME === 'light'

const THEME_PREFERENCE_PLUGIN = './plugins/with-android-theme-preference'

const withThemePreference = (config, defaultTheme) => ({
  ...config,
  plugins: [...config.plugins, [THEME_PREFERENCE_PLUGIN, { defaultTheme }]],
})

const withLightChrome = (config) => ({
  ...withThemePreference(config, 'light'),
  userInterfaceStyle: 'light',
  androidStatusBar: { ...config.androidStatusBar, barStyle: 'dark-content' },
  androidNavigationBar: { ...config.androidNavigationBar, barStyle: 'dark-content' },
})

module.exports = ({ config }) =>
  isLightBuildDefault ? withLightChrome(config) : withThemePreference(config, null)
module.exports.withLightChrome = withLightChrome
module.exports.withThemePreference = withThemePreference
