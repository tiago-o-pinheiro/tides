const { withDangerousMod, AndroidConfig } = require('@expo/config-plugins')
const fs = require('fs')
const path = require('path')

const PLUGIN_NAME = 'with-android-widget-previews'

// react-native-android-widget's own `previewImage` support copies one
// density-independent file into `res/drawable/` and never writes
// `android:previewLayout` at all — so on API 31+, where the launcher renders a
// real layout at the widget's true cell size, Tides had nothing to show and the
// picker fell back to the app icon on a bare plate. This plugin owns both
// attributes and the five density buckets; `app.json` must therefore NOT set
// `previewImage`, or the library would copy a duplicate into `res/drawable/`.
const previewDrawableName = (widgetName) => `${widgetName.toLowerCase()}_preview`

const previewLayoutName = (widgetName) => `widgetpreview_${widgetName.toLowerCase()}`

const previewFileName = (widgetName) => `${previewDrawableName(widgetName)}.png`

const providerXmlName = (widgetName) => `widgetprovider_${widgetName.toLowerCase()}.xml`

const buildPreviewLayoutXml = (widgetName) =>
  '<?xml version="1.0" encoding="utf-8"?>\n' +
  '<ImageView xmlns:android="http://schemas.android.com/apk/res/android"\n' +
  '    android:layout_width="match_parent"\n' +
  '    android:layout_height="match_parent"\n' +
  '    android:scaleType="fitCenter"\n' +
  '    android:importantForAccessibility="no"\n' +
  `    android:src="@drawable/${previewDrawableName(widgetName)}" />\n`

// Stripping first and re-inserting after the same anchor is what makes a second
// prebuild over an existing `android/` produce byte-identical output.
const applyPreviewAttributes = (providerXml, widgetName) => {
  if (!providerXml.includes('<appwidget-provider')) {
    throw new Error(
      `[${PLUGIN_NAME}] ${providerXmlName(widgetName)} is not an <appwidget-provider> document. ` +
        'react-native-android-widget changed the shape it writes; without both preview attributes the OS picker falls back to the app icon on a blank plate.',
    )
  }

  const stripped = providerXml.replace(/^[ \t]*android:(previewImage|previewLayout)="[^"]*"\r?\n/gm, '')
  const anchor = /^([ \t]*)android:initialLayout="[^"]*"\r?\n/m.exec(stripped)
  if (anchor === null) {
    throw new Error(
      `[${PLUGIN_NAME}] ${providerXmlName(widgetName)} has no android:initialLayout attribute to anchor the preview attributes to. ` +
        'react-native-android-widget changed the shape it writes; without both preview attributes the OS picker falls back to the app icon on a blank plate.',
    )
  }

  const indent = anchor[1]
  return stripped.replace(
    /^([ \t]*)android:initialLayout="[^"]*"\r?\n/m,
    (matched) =>
      matched +
      `${indent}android:previewImage="@drawable/${previewDrawableName(widgetName)}"\n` +
      `${indent}android:previewLayout="@layout/${previewLayoutName(widgetName)}"\n`,
  )
}

const readDrawableBuckets = (assetDirPath) => {
  if (!fs.existsSync(assetDirPath)) {
    throw new Error(
      `[${PLUGIN_NAME}] No preview assets at ${assetDirPath}. Run \`bun run generate:widget-previews\` in apps/mobile.`,
    )
  }
  const buckets = fs
    .readdirSync(assetDirPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('drawable-'))
    .map((entry) => entry.name)
    .sort()

  if (buckets.length === 0) {
    throw new Error(
      `[${PLUGIN_NAME}] ${assetDirPath} holds no drawable-* buckets. Run \`bun run generate:widget-previews\` in apps/mobile.`,
    )
  }
  return buckets
}

const copyPreviewDrawables = (assetDirPath, resourceDir, widgetNames) => {
  const buckets = readDrawableBuckets(assetDirPath)
  const missing = []

  for (const bucket of buckets) {
    for (const widgetName of widgetNames) {
      const source = path.join(assetDirPath, bucket, previewFileName(widgetName))
      if (!fs.existsSync(source)) {
        missing.push(`${bucket}/${previewFileName(widgetName)}`)
        continue
      }
      const targetDir = path.join(resourceDir, bucket)
      fs.mkdirSync(targetDir, { recursive: true })
      fs.copyFileSync(source, path.join(targetDir, previewFileName(widgetName)))
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `[${PLUGIN_NAME}] Missing preview assets:\n` +
        missing.map((entry) => `  ${entry}`).join('\n') +
        '\nRun `bun run generate:widget-previews` in apps/mobile.',
    )
  }
}

const writePreviewLayouts = (resourceDir, widgetNames) => {
  const layoutDir = path.join(resourceDir, 'layout')
  fs.mkdirSync(layoutDir, { recursive: true })
  for (const widgetName of widgetNames) {
    fs.writeFileSync(
      path.join(layoutDir, `${previewLayoutName(widgetName)}.xml`),
      buildPreviewLayoutXml(widgetName),
    )
  }
}

const patchProviderXmls = (resourceDir, widgetNames) => {
  for (const widgetName of widgetNames) {
    const providerPath = path.join(resourceDir, 'xml', providerXmlName(widgetName))
    if (!fs.existsSync(providerPath)) {
      throw new Error(
        `[${PLUGIN_NAME}] ${providerPath} does not exist. This plugin must run after react-native-android-widget writes it — ` +
          'register it before react-native-android-widget in app.json, since an earlier-registered mod runs later.',
      )
    }
    fs.writeFileSync(
      providerPath,
      applyPreviewAttributes(fs.readFileSync(providerPath, 'utf8'), widgetName),
    )
  }
}

const withAndroidWidgetPreviews = (config, params) => {
  const { widgetNames, assetDir } = params ?? {}
  if (!Array.isArray(widgetNames) || widgetNames.length === 0) {
    throw new Error(`[${PLUGIN_NAME}] "widgetNames" must be a non-empty array of widget names.`)
  }
  if (typeof assetDir !== 'string' || assetDir.length === 0) {
    throw new Error(`[${PLUGIN_NAME}] "assetDir" must be the path to the generated preview buckets.`)
  }

  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const { projectRoot } = modConfig.modRequest
      const resourceDir = await AndroidConfig.Paths.getResourceFolderAsync(projectRoot)
      const assetDirPath = path.resolve(projectRoot, assetDir)

      copyPreviewDrawables(assetDirPath, resourceDir, widgetNames)
      writePreviewLayouts(resourceDir, widgetNames)
      patchProviderXmls(resourceDir, widgetNames)

      return modConfig
    },
  ])
}

module.exports = withAndroidWidgetPreviews
module.exports.previewDrawableName = previewDrawableName
module.exports.previewLayoutName = previewLayoutName
module.exports.previewFileName = previewFileName
module.exports.providerXmlName = providerXmlName
module.exports.buildPreviewLayoutXml = buildPreviewLayoutXml
module.exports.applyPreviewAttributes = applyPreviewAttributes
module.exports.copyPreviewDrawables = copyPreviewDrawables
module.exports.writePreviewLayouts = writePreviewLayouts
module.exports.patchProviderXmls = patchProviderXmls
