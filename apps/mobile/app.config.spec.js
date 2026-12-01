import { describe, expect, it } from 'vitest'
import resolveConfig from './app.config'
import appJson from './app.json'

const { withLightChrome } = resolveConfig

const THEME_PLUGIN = './plugins/with-android-theme-preference'

describe('[app.config]', () => {
  it('Given no theme variable, should keep every app.json value and only add the theme-preference plugin', () => {
    const { plugins, ...rest } = resolveConfig({ config: appJson.expo })
    const { plugins: basePlugins, ...baseRest } = appJson.expo

    expect(rest).toEqual(baseRest)
    expect(plugins.slice(0, -1)).toEqual(basePlugins)
    expect(plugins.at(-1)).toEqual([THEME_PLUGIN, { defaultTheme: null }])
  })

  it('Given the Light build default, should pin the light interface and dark system-bar icons', () => {
    const light = withLightChrome(appJson.expo)

    expect(light.userInterfaceStyle).toBe('light')
    expect(light.androidStatusBar.barStyle).toBe('dark-content')
    expect(light.androidNavigationBar.barStyle).toBe('dark-content')
    expect(light.plugins.at(-1)).toEqual([THEME_PLUGIN, { defaultTheme: 'light' }])
  })

  it('Given the Light build default, should keep every other app.json value identical', () => {
    const { userInterfaceStyle, androidStatusBar, androidNavigationBar, plugins, ...rest } =
      withLightChrome(appJson.expo)
    const { userInterfaceStyle: _ui, plugins: basePlugins, ...baseRest } = appJson.expo

    expect(rest).toEqual(baseRest)
    expect(plugins.slice(0, -1)).toEqual(basePlugins)
  })
})

describe('[app.config] location permissions', () => {
  const evaluated = resolveConfig({ config: appJson.expo })
  const locationPlugin = evaluated.plugins.find(
    (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-location',
  )

  it('Given the evaluated config, should declare precise and approximate location so Android 12+ offers its own choice', () => {
    expect(evaluated.android.permissions).toEqual(
      expect.arrayContaining([
        'android.permission.ACCESS_COARSE_LOCATION',
        'android.permission.ACCESS_FINE_LOCATION',
      ]),
    )
  })

  it('Given the evaluated config, should no longer block precise location', () => {
    expect(evaluated.android.blockedPermissions).not.toContain(
      'android.permission.ACCESS_FINE_LOCATION',
    )
  })

  it('Given the expo-location plugin, should stay foreground-only with no background location or foreground service', () => {
    expect(locationPlugin?.[1]).toMatchObject({
      isAndroidForegroundServiceEnabled: false,
      isIosBackgroundLocationEnabled: false,
      locationAlwaysAndWhenInUsePermission: false,
      locationAlwaysPermission: false,
    })
    expect(evaluated.android.permissions).not.toContain(
      'android.permission.ACCESS_BACKGROUND_LOCATION',
    )
  })
})
