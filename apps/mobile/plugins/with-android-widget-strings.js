const {
  withAndroidManifest,
  withDangerousMod,
  withStringsXml,
  AndroidConfig,
  XML,
} = require('@expo/config-plugins')

const PLUGIN_NAME = 'with-android-widget-strings'

// The OS widget picker reads these from Android string resources, not from
// the app's own TS translation dictionaries — react-native-android-widget's
// own config plugin only ever writes the English default of `description`
// (and never touches `name` at all), so this plugin owns every locale of
// both, matching keys with whatever it wrote for the default locale.
const LOCALE_QUALIFIERS = {
  en: 'values',
  es: 'values-es',
  'pt-BR': 'values-pt-rBR',
}

const requireLocaleText = (localeStrings, locale, fieldLabel) => {
  const text = localeStrings[locale]
  if (typeof text !== 'string' || text.length === 0) {
    throw new Error(
      `[${PLUGIN_NAME}] Missing ${fieldLabel} for locale "${locale}". ` +
        'The OS widget picker falls back to no text at all for a missing locale, not to English — ' +
        'every locale must be supplied explicitly.',
    )
  }
  return text
}

// Scoped per widget: a shared `widget_name` key would give every widget the
// same OS-picker label the moment a second one exists.
const widgetNameKey = (widgetName) => `widget_${widgetName.toLowerCase()}_name`

const widgetDescriptionKey = (widgetName) => `widget_${widgetName.toLowerCase()}_description`

const buildWidgetStringEntries = ({ widgetName, name, description }, locale) => [
  {
    $: { name: widgetNameKey(widgetName) },
    _: requireLocaleText(name, locale, 'widget.name'),
  },
  {
    $: { name: widgetDescriptionKey(widgetName) },
    _: requireLocaleText(description, locale, 'widget.description'),
  },
]

const mergeWidgetStrings = (existingXml, params, locale) =>
  AndroidConfig.Strings.setStringItem(
    buildWidgetStringEntries(params, locale),
    AndroidConfig.Resources.ensureDefaultResourceXML(existingXml),
  )

// react-native-android-widget only ever *adds* a receiver; it returns early when one
// with the same name is already in the manifest, so an incremental prebuild over a
// previously generated project keeps whatever `android:label` it was first given. When
// that label is a key this plugin no longer writes, the OS picker shows no name at all.
// A receiver that is not there yet is not a failure — RNAW is about to add it with the
// label straight from app.json.
const applyReceiverLabel = (androidManifest, { widgetName }) => {
  const application = androidManifest?.manifest?.application?.[0]
  const receiver = application?.receiver?.find((candidate) =>
    candidate?.$?.['android:name']?.endsWith(`.${widgetName}`),
  )
  if (receiver) receiver.$['android:label'] = `@string/${widgetNameKey(widgetName)}`
  return androidManifest
}

const withReceiverLabel = (config, params) =>
  withAndroidManifest(config, (modConfig) => {
    modConfig.modResults = applyReceiverLabel(modConfig.modResults, params)
    return modConfig
  })

const withAndroidWidgetStrings = (config, params) => {
  // react-native-android-widget re-adds translatable="false" to the default locale's
  // description key via its own withStringsXml consumer, which always composes after
  // this dangerousMod. To win that key back, this plugin must appear before
  // react-native-android-widget in app.json — withStringsXml consumers registered
  // earlier run their mutation later (closest to the file write).
  const configWithDescriptionOverride = withDefaultDescriptionOverride(
    withReceiverLabel(config, params),
    params,
  )

  return withDangerousMod(configWithDescriptionOverride, [
    'android',
    async (modConfig) => {
      const { projectRoot } = modConfig.modRequest

      for (const [locale, kind] of Object.entries(LOCALE_QUALIFIERS)) {
        const filePath = await AndroidConfig.Strings.getProjectStringsXMLPathAsync(projectRoot, { kind })
        const existingXml = await AndroidConfig.Resources.readResourcesXMLAsync({ path: filePath })
        const mergedXml = mergeWidgetStrings(existingXml, params, locale)
        await XML.writeXMLAsync({ path: filePath, xml: mergedXml })
      }

      return modConfig
    },
  ])
}

const buildDescriptionOverrideEntry = ({ widgetName, description }) => [
  {
    $: { name: widgetDescriptionKey(widgetName) },
    _: requireLocaleText(description, 'en', 'widget.description'),
  },
]

const applyDescriptionOverride = (existingXml, params) =>
  AndroidConfig.Strings.setStringItem(
    buildDescriptionOverrideEntry(params),
    AndroidConfig.Resources.ensureDefaultResourceXML(existingXml),
  )

const withDefaultDescriptionOverride = (config, params) =>
  withStringsXml(config, (modConfig) => {
    modConfig.modResults = applyDescriptionOverride(modConfig.modResults, params)
    return modConfig
  })

module.exports = withAndroidWidgetStrings
module.exports.widgetNameKey = widgetNameKey
module.exports.widgetDescriptionKey = widgetDescriptionKey
module.exports.buildWidgetStringEntries = buildWidgetStringEntries
module.exports.mergeWidgetStrings = mergeWidgetStrings
module.exports.buildDescriptionOverrideEntry = buildDescriptionOverrideEntry
module.exports.applyDescriptionOverride = applyDescriptionOverride
module.exports.withDefaultDescriptionOverride = withDefaultDescriptionOverride
module.exports.applyReceiverLabel = applyReceiverLabel
