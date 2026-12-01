import { describe, expect, it } from 'vitest'
import withAndroidTextBoundsFix from './with-android-text-bounds-fix'

const { patchStylesXml } = withAndroidTextBoundsFix

const findStyleGroup = (xml, name) => xml.resources.style.find((group) => group.$.name === name)
const findItem = (group, name) => group.item.find((item) => item.$.name === name)

const TEMPLATE_STYLES_XML = {
  resources: {
    style: [
      {
        $: { name: 'AppTheme', parent: 'Theme.AppCompat.DayNight.NoActionBar' },
        item: [
          { $: { name: 'android:enforceNavigationBarContrast', 'tools:targetApi': '29' }, _: 'true' },
          { $: { name: 'android:editTextBackground' }, _: '@drawable/rn_edit_text_material' },
          { $: { name: 'colorPrimary' }, _: '@color/colorPrimary' },
          { $: { name: 'android:statusBarColor' }, _: '#0f1519' },
        ],
      },
      {
        $: { name: 'Theme.App.SplashScreen', parent: 'Theme.SplashScreen' },
        item: [
          { $: { name: 'windowSplashScreenBackground' }, _: '@color/splashscreen_background' },
          { $: { name: 'postSplashScreenTheme' }, _: '@style/AppTheme' },
        ],
      },
    ],
  },
}

const cloneTemplate = () => JSON.parse(JSON.stringify(TEMPLATE_STYLES_XML))

describe('[with-android-text-bounds-fix]', () => {
  it('Given the Expo styles.xml template, should add a Widget.App.TextView style with useBoundsForWidth forced off', () => {
    const patched = patchStylesXml(cloneTemplate())

    const textViewStyle = findStyleGroup(patched, 'Widget.App.TextView')
    expect(textViewStyle.$.parent).toBe('android:Widget.TextView')

    const useBoundsForWidth = findItem(textViewStyle, 'android:useBoundsForWidth')
    expect(useBoundsForWidth._).toBe('false')
    expect(useBoundsForWidth.$['tools:targetApi']).toBe('34')
  })

  it('Given the Expo styles.xml template, should register the new style as the theme default TextView style', () => {
    const patched = patchStylesXml(cloneTemplate())

    const appTheme = findStyleGroup(patched, 'AppTheme')
    const textViewStyleItem = findItem(appTheme, 'android:textViewStyle')

    expect(textViewStyleItem._).toBe('@style/Widget.App.TextView')
  })

  it('Given the Expo styles.xml template, should leave the AppTheme parent and its existing items untouched', () => {
    const patched = patchStylesXml(cloneTemplate())

    const appTheme = findStyleGroup(patched, 'AppTheme')

    expect(appTheme.$.parent).toBe('Theme.AppCompat.DayNight.NoActionBar')
    expect(findItem(appTheme, 'android:enforceNavigationBarContrast')._).toBe('true')
    expect(findItem(appTheme, 'colorPrimary')._).toBe('@color/colorPrimary')
    expect(findItem(appTheme, 'android:statusBarColor')._).toBe('#0f1519')
  })

  it('Given the Expo styles.xml template, should leave unrelated styles (e.g. the splash theme) untouched', () => {
    const patched = patchStylesXml(cloneTemplate())

    const splashTheme = findStyleGroup(patched, 'Theme.App.SplashScreen')

    expect(splashTheme).toEqual(TEMPLATE_STYLES_XML.resources.style[1])
  })

  it('Given styles.xml already patched once, re-patching should leave both style groups byte-identical rather than duplicating entries', () => {
    const patchedOnce = patchStylesXml(cloneTemplate())
    const patchedTwice = patchStylesXml(JSON.parse(JSON.stringify(patchedOnce)))

    expect(patchedTwice).toEqual(patchedOnce)
    expect(patchedTwice.resources.style).toHaveLength(3)
  })

  it('Given styles.xml already patched once, re-patching should not append a second useBoundsForWidth item or a second Widget.App.TextView group', () => {
    const patchedOnce = patchStylesXml(cloneTemplate())
    const patchedTwice = patchStylesXml(JSON.parse(JSON.stringify(patchedOnce)))

    const textViewStyleGroups = patchedTwice.resources.style.filter((group) => group.$.name === 'Widget.App.TextView')
    expect(textViewStyleGroups).toHaveLength(1)
    expect(textViewStyleGroups[0].item.filter((item) => item.$.name === 'android:useBoundsForWidth')).toHaveLength(1)

    const appTheme = findStyleGroup(patchedTwice, 'AppTheme')
    expect(appTheme.item.filter((item) => item.$.name === 'android:textViewStyle')).toHaveLength(1)
  })

  it('Given a styles.xml without an AppTheme style, should throw instead of silently creating one with the wrong parent', () => {
    const withoutAppTheme = {
      resources: { style: [TEMPLATE_STYLES_XML.resources.style[1]] },
    }

    expect(() => patchStylesXml(withoutAppTheme)).toThrow(/Could not find the "AppTheme" style/)
  })
})
