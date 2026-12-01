import { describe, expect, it, vi } from 'vitest'

vi.mock('expo-file-system', () => ({ File: class {}, Paths: {} }))

import { THEME_PREFERENCE_FILE_NAME as JS_FILE_NAME } from '../src/core/app/theme-host/theme-preference-store'
import withAndroidThemePreference from './with-android-theme-preference'

const { patchMainApplication, patchMainActivity, THEME_PREFERENCE_FILE_NAME } = withAndroidThemePreference

const TEMPLATE_MAIN_APPLICATION = `package com.tidesmobile.app

class MainApplication : Application(), ReactApplication {
  override fun onCreate() {
    super.onCreate()
    loadReactNative(this)
  }
}
`

const TEMPLATE_MAIN_ACTIVITY = `package com.tidesmobile.app

class MainActivity : ReactActivity() {
  override fun getMainComponentName(): String = "main"
}
`

const kotlin = (contents) => ({ language: 'kt', contents })

describe('[with-android-theme-preference]', () => {
  it('Given the JS side writes the preference, should read the very same file name natively', () => {
    expect(THEME_PREFERENCE_FILE_NAME).toBe(JS_FILE_NAME)
  })

  it('Given the Expo Kotlin template, should pin the night mode before React Native loads', () => {
    const patched = patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION), null)

    const superAt = patched.indexOf('super.onCreate()')
    const nightModeAt = patched.indexOf('MODE_NIGHT_NO')
    const loadAt = patched.indexOf('loadReactNative(this)')

    expect(superAt).toBeLessThan(nightModeAt)
    expect(nightModeAt).toBeLessThan(loadAt)
  })

  it('Given no stored choice on a default build, should leave the night mode untouched', () => {
    const patched = patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION), null)

    expect(patched).toContain('?: ""')
  })

  it('Given the preview-light build, should open in day mode until the person chooses', () => {
    const patched = patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION), 'light')

    expect(patched).toContain('?: "light"')
  })

  it('Given an already patched file, should not add the block twice', () => {
    const application = patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION), null)
    const activity = patchMainActivity(kotlin(TEMPLATE_MAIN_ACTIVITY))

    expect(patchMainApplication(kotlin(application), null)).toBe(application)
    expect(patchMainActivity(kotlin(activity))).toBe(activity)
  })

  it('Given a file prebuilt for preview-light, should rewrite the default on the next default prebuild', () => {
    const preview = patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION), 'light')
    const production = patchMainApplication(kotlin(preview), null)

    expect(production).toContain('?: ""')
    expect(production).not.toContain('?: "light"')
    expect(production).toBe(patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION), null))
  })

  it('Given a file patched before the generated markers existed, should replace the old block rather than add a second', () => {
    const legacy = TEMPLATE_MAIN_APPLICATION.replace(
      'super.onCreate()',
      `super.onCreate()
    val tidesThemePreference = runCatching {
      java.io.File(filesDir, "tides-theme-preference").takeIf { it.exists() }?.readText()?.trim()
    }.getOrNull() ?: "light"
    when (tidesThemePreference) {
      "light" -> androidx.appcompat.app.AppCompatDelegate.setDefaultNightMode(androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_NO)
      "dark" -> androidx.appcompat.app.AppCompatDelegate.setDefaultNightMode(androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_YES)
    }`,
    )

    expect(patchMainApplication(kotlin(legacy), null)).toBe(patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION), null))
  })

  it('Given a theme change at runtime, should repaint the navigation bar only when the app pins a night mode', () => {
    const patched = patchMainActivity(kotlin(TEMPLATE_MAIN_ACTIVITY))

    expect(patched).toContain('override fun onConfigurationChanged')
    expect(patched).toContain('isAppearanceLightNavigationBars = !isNight')
    expect(patched).toContain('MODE_NIGHT_YES) return')
  })

  it('Given a Java template, should refuse to build', () => {
    expect(() => patchMainApplication({ language: 'java', contents: '' }, null)).toThrow(/only patches Kotlin/)
    expect(() => patchMainActivity({ language: 'java', contents: '' })).toThrow(/only patches Kotlin/)
  })

  it('Given a template without the anchors, should refuse to build', () => {
    expect(() => patchMainApplication(kotlin('class MainApplication'), null)).toThrow(/template changed/)
    expect(() => patchMainActivity(kotlin('class Other'))).toThrow(/template changed/)
  })
})
