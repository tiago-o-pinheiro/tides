import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

type LocaleFile = { ios: Record<string, string> }

const readLocale = (name: string): LocaleFile =>
  JSON.parse(readFileSync(join(__dirname, `${name}.json`), 'utf-8')) as LocaleFile

const appConfig = JSON.parse(readFileSync(join(__dirname, '..', 'app.json'), 'utf-8')) as {
  expo: {
    plugins: Array<string | [string, Record<string, unknown>]>
    ios: { infoPlist: Record<string, string> }
  }
}

const pluginOptions = (name: string): Record<string, unknown> => {
  const entry = appConfig.expo.plugins.find(
    (plugin) => Array.isArray(plugin) && plugin[0] === name,
  )
  return Array.isArray(entry) ? entry[1] : {}
}

const LOCALES = ['en', 'es', 'pt-BR'] as const

const EXPECTED_LOCATION_PURPOSE = {
  en: 'Tides uses your location to name your city, read the weather and sky around you, and keep roughly where each entry was written.',
  es: 'Tides usa tu ubicación para saber el nombre de tu ciudad, leer el tiempo y el cielo a tu alrededor y guardar más o menos dónde escribiste cada entrada.',
  'pt-BR':
    'O Tides usa a sua localização para saber o nome da sua cidade, ler o tempo e o céu ao seu redor e guardar mais ou menos onde cada registro foi escrito.',
} as const

const EXPECTED_HEALTH_SHARE_PURPOSE = {
  en: 'Tides does not read Apple Health data; it only saves the mood you choose if you turn this on in Tides settings.',
  es: 'Tides no lee datos de Salud; solo guarda el estado de ánimo que eliges si activas esta opción en los ajustes de Tides.',
  'pt-BR':
    'O Tides não lê dados do app Saúde; só guarda o humor que você escolhe se você ativar essa opção nas configurações do Tides.',
} as const

const EXPECTED_MICROPHONE_PURPOSE = {
  en: "Tides uses the microphone so you can speak your entry instead of typing it. The recording is sent to OpenAI to be written out. Tides doesn't keep it on its servers.",
  es: "Tides usa el micrófono para que puedas dictar tu entrada en lugar de escribirla. La grabación se envía a OpenAI para transcribirla. Tides no la guarda en sus servidores.",
  "pt-BR": "O Tides usa o microfone para você falar seu registro em vez de digitar. A gravação é enviada à OpenAI para ser transcrita. O Tides não guarda a gravação em seus servidores.",
} as const

const EXPECTED_HOME_SCREEN_NAME = {
  en: 'Tides Diary',
  es: 'Tides Diario',
  'pt-BR': 'Tides Diário',
} as const

describe('[iOS permission strings]', () => {
  it('Given the location purpose, should name the city, the weather and sky, and the per-entry place in every language', () => {
    for (const locale of LOCALES) {
      expect(readLocale(locale).ios.NSLocationWhenInUseUsageDescription).toBe(
        EXPECTED_LOCATION_PURPOSE[locale],
      )
    }
  })

  it('Given the expo-location default, should be the English purpose string', () => {
    expect(pluginOptions('expo-location').locationWhenInUsePermission).toBe(
      EXPECTED_LOCATION_PURPOSE.en,
    )
  })

  it('Given Face ID is never used, should declare no Face ID purpose in any locale or in the config', () => {
    for (const locale of LOCALES) {
      expect(readLocale(locale).ios).not.toHaveProperty('NSFaceIDUsageDescription')
    }
    expect(pluginOptions('expo-secure-store').faceIDPermission).toBe(false)
  })

  it('Given the app, should not ask the keychain for biometric protection anywhere', () => {
    const sources = readFileSync(join(__dirname, '..', 'package.json'), 'utf-8')
    expect(sources).not.toContain('expo-local-authentication')
  })

  it('Given the Health share purpose, should state that Tides does not read Health data in every language and in the plugin options', () => {
    for (const locale of LOCALES) {
      expect(readLocale(locale).ios.NSHealthShareUsageDescription).toBe(
        EXPECTED_HEALTH_SHARE_PURPOSE[locale],
      )
    }
    expect(pluginOptions('./plugins/with-healthkit-write-only').shareDescription).toBe(
      EXPECTED_HEALTH_SHARE_PURPOSE.en,
    )
  })

  it('Given the Health update purpose, should still be present in every language and in the plugin options', () => {
    for (const locale of LOCALES) {
      expect(readLocale(locale).ios.NSHealthUpdateUsageDescription).toBeTruthy()
    }
    expect(pluginOptions('./plugins/with-healthkit-write-only').updateDescription).toBeTruthy()
  })

  it('Given the voice purposes, should be localized in every language, match the English plugin default and declare no speech-recognition purpose', () => {
    for (const locale of LOCALES) {
      expect(readLocale(locale).ios.NSMicrophoneUsageDescription).toBe(EXPECTED_MICROPHONE_PURPOSE[locale])
      expect(readLocale(locale).ios).not.toHaveProperty('NSSpeechRecognitionUsageDescription')
    }
    expect(pluginOptions('expo-audio').microphonePermission).toBe(EXPECTED_MICROPHONE_PURPOSE.en)
  })

  it('Given the voice entry, should declare the Android microphone permission', () => {
    const android = (appConfig.expo as unknown as { android: { permissions: string[] } }).android
    expect(android.permissions).toContain('android.permission.RECORD_AUDIO')
  })

  it('Given the home-screen name, should be localized per language and the base should be Tides Diary', () => {
    for (const locale of LOCALES) {
      const { ios } = readLocale(locale)
      expect(ios.CFBundleDisplayName).toBe(EXPECTED_HOME_SCREEN_NAME[locale])
      expect(ios.CFBundleName).toBe(EXPECTED_HOME_SCREEN_NAME[locale])
    }
    expect(appConfig.expo.ios.infoPlist.CFBundleDisplayName).toBe('Tides Diary')
    expect(appConfig.expo.ios.infoPlist.CFBundleName).toBe('Tides Diary')
  })

  it('Given the App Store name is taken, should never use the bare name Tides as a display name', () => {
    for (const locale of LOCALES) {
      expect(readLocale(locale).ios.CFBundleDisplayName).not.toBe('Tides')
    }
    expect(appConfig.expo.ios.infoPlist.CFBundleDisplayName).not.toBe('Tides')
  })
})
