import { describe, expect, it } from 'vitest'
import withFontScaleLayoutFlag from './with-font-scale-layout-flag'

const { patchMainApplication } = withFontScaleLayoutFlag

const TEMPLATE_MAIN_APPLICATION = `package com.tidesmobile.app

class MainApplication : Application(), ReactApplication {
  override fun onCreate() {
    super.onCreate()
    DefaultNewArchitectureEntryPoint.releaseLevel = ReleaseLevel.STABLE
    loadReactNative(this)
    ApplicationLifecycleDispatcher.onApplicationCreate(this)
  }
}
`

const kotlin = (contents) => ({ language: 'kt', contents })

describe('[with-font-scale-layout-flag]', () => {
  it('Given the Expo Kotlin template, should force enableFontScaleChangesUpdatingLayout on', () => {
    const patched = patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION))

    expect(patched).toContain('override fun enableFontScaleChangesUpdatingLayout(): Boolean = true')
  })

  it('Given the Expo Kotlin template, should place the override after loadReactNative and before the Expo lifecycle dispatch', () => {
    const patched = patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION))

    const loadReactNativeAt = patched.indexOf('loadReactNative(this)')
    const overrideAt = patched.indexOf('enableFontScaleChangesUpdatingLayout')
    const lifecycleDispatchAt = patched.indexOf('ApplicationLifecycleDispatcher.onApplicationCreate')

    expect(loadReactNativeAt).toBeLessThan(overrideAt)
    expect(overrideAt).toBeLessThan(lifecycleDispatchAt)
  })

  it('Given the Expo Kotlin template, should reuse the release level the entry point already installed', () => {
    const patched = patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION))

    expect(patched).toContain('when (com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.releaseLevel)')
    expect(patched).toContain('ReactNativeFeatureFlagsOverrides_RNOSS_Stable_Android(')
    expect(patched).toContain('ReactNativeFeatureFlagsOverrides_RNOSS_Canary_Android()')
    expect(patched).toContain('ReactNativeFeatureFlagsOverrides_RNOSS_Experimental_Android()')
  })

  it('Given an already patched MainApplication, should leave it byte-identical', () => {
    const patchedOnce = patchMainApplication(kotlin(TEMPLATE_MAIN_APPLICATION))
    const patchedTwice = patchMainApplication(kotlin(patchedOnce))

    expect(patchedTwice).toBe(patchedOnce)
  })

  it('Given a Kotlin MainApplication without the loadReactNative anchor, should throw', () => {
    const withoutAnchor = TEMPLATE_MAIN_APPLICATION.replace('loadReactNative(this)', 'SoLoader.init(this, false)')

    expect(() => patchMainApplication(kotlin(withoutAnchor))).toThrow(/Could not find "loadReactNative\(this\)"/)
  })

  it('Given a Java MainApplication, should throw instead of silently skipping', () => {
    expect(() =>
      patchMainApplication({ language: 'java', contents: TEMPLATE_MAIN_APPLICATION }),
    ).toThrow(/only patches Kotlin/)
  })
})
