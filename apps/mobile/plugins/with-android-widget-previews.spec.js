import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import withAndroidWidgetPreviews from './with-android-widget-previews'

const {
  applyPreviewAttributes,
  buildPreviewLayoutXml,
  copyPreviewDrawables,
  patchProviderXmls,
  previewFileName,
  writePreviewLayouts,
} = withAndroidWidgetPreviews

// Verbatim from react-native-android-widget's own writer, blank runs included —
// the point of the guards below is to notice when the library stops emitting
// this shape, so the fixture has to be the shape it actually emits.
const providerXml = (extra = '') =>
  '<?xml version="1.0" encoding="utf-8"?>\n' +
  '<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"\n' +
  '    android:minWidth="110dp"\n' +
  '    android:minHeight="110dp"\n' +
  '    android:targetCellWidth="4"\n' +
  '    android:targetCellHeight="2"\n' +
  '\n' +
  '    android:resizeMode="horizontal|vertical"\n' +
  '\n' +
  '    android:description="@string/widget_skywidget_description"\n' +
  '\n' +
  '    android:initialLayout="@layout/rn_widget"\n' +
  extra +
  '\n' +
  '    android:updatePeriodMillis="0"\n' +
  '    android:widgetCategory="home_screen">\n' +
  '</appwidget-provider>\n'

const BUCKETS = ['drawable-mdpi', 'drawable-hdpi', 'drawable-xhdpi', 'drawable-xxhdpi', 'drawable-xxxhdpi']

const WIDGETS = ['SkyWidget', 'TodayWidget']

const workDirs = []

const makeWorkDir = () => {
  const dir = mkdtempSync(join(tmpdir(), 'widget-previews-spec-'))
  workDirs.push(dir)
  return dir
}

const seedAssets = (buckets = BUCKETS, widgets = WIDGETS) => {
  const assetDir = join(makeWorkDir(), 'widget-previews')
  for (const bucket of buckets) {
    mkdirSync(join(assetDir, bucket), { recursive: true })
    for (const widgetName of widgets) {
      writeFileSync(join(assetDir, bucket, previewFileName(widgetName)), `${bucket}:${widgetName}`)
    }
  }
  return assetDir
}

const seedResourceDir = (extra = '') => {
  const resourceDir = join(makeWorkDir(), 'res')
  mkdirSync(join(resourceDir, 'xml'), { recursive: true })
  for (const widgetName of WIDGETS) {
    writeFileSync(
      join(resourceDir, 'xml', `widgetprovider_${widgetName.toLowerCase()}.xml`),
      providerXml(extra),
    )
  }
  return resourceDir
}

afterEach(() => {
  while (workDirs.length > 0) rmSync(workDirs.pop(), { recursive: true, force: true })
})

describe('[with-android-widget-previews]', () => {
  it('Given the provider XML react-native-android-widget writes, should add both previewImage and previewLayout', () => {
    const patched = applyPreviewAttributes(providerXml(), 'SkyWidget')

    expect(patched).toContain('android:previewImage="@drawable/skywidget_preview"')
    expect(patched).toContain('android:previewLayout="@layout/widgetpreview_skywidget"')
  })

  it('Given the provider XML, should keep the attributes inside the appwidget-provider element and after initialLayout', () => {
    const patched = applyPreviewAttributes(providerXml(), 'SkyWidget')

    expect(patched.indexOf('android:initialLayout')).toBeLessThan(patched.indexOf('android:previewImage'))
    expect(patched.indexOf('android:previewLayout')).toBeLessThan(patched.indexOf('</appwidget-provider>'))
    expect(patched).toContain('    android:previewImage=')
  })

  it('Given each widget, should scope the drawable and layout names so two widgets never share one preview', () => {
    const sky = applyPreviewAttributes(providerXml(), 'SkyWidget')
    const today = applyPreviewAttributes(providerXml(), 'TodayWidget')

    expect(sky).toContain('@drawable/skywidget_preview')
    expect(today).toContain('@drawable/todaywidget_preview')
    expect(today).not.toContain('skywidget_preview')
  })

  it('Given an already-patched provider XML, re-patching should produce byte-identical output', () => {
    const once = applyPreviewAttributes(providerXml(), 'SkyWidget')
    const twice = applyPreviewAttributes(once, 'SkyWidget')

    expect(twice).toBe(once)
    expect(twice.match(/android:previewImage=/g)).toHaveLength(1)
    expect(twice.match(/android:previewLayout=/g)).toHaveLength(1)
  })

  it('Given a provider XML carrying stale preview attributes, should replace rather than append them', () => {
    const stale =
      '    android:previewImage="@drawable/old_preview"\n' +
      '    android:previewLayout="@layout/old_preview"\n'
    const patched = applyPreviewAttributes(providerXml(stale), 'SkyWidget')

    expect(patched).not.toContain('old_preview')
    expect(patched.match(/android:previewImage=/g)).toHaveLength(1)
  })

  it('Given a provider XML with no initialLayout attribute, should throw rather than silently write nothing', () => {
    const withoutAnchor = providerXml().replace('    android:initialLayout="@layout/rn_widget"\n', '')

    expect(() => applyPreviewAttributes(withoutAnchor, 'SkyWidget')).toThrow(/no android:initialLayout/)
  })

  it('Given a document that is not an appwidget-provider, should throw rather than patch it', () => {
    expect(() => applyPreviewAttributes('<resources></resources>\n', 'SkyWidget')).toThrow(
      /not an <appwidget-provider>/,
    )
  })

  it('Given the generated buckets, should copy every density for every widget into res/', () => {
    const assetDir = seedAssets()
    const resourceDir = seedResourceDir()

    copyPreviewDrawables(assetDir, resourceDir, WIDGETS)

    for (const bucket of BUCKETS) {
      for (const widgetName of WIDGETS) {
        const copied = readFileSync(join(resourceDir, bucket, previewFileName(widgetName)), 'utf8')
        expect(copied).toBe(`${bucket}:${widgetName}`)
      }
    }
  })

  it('Given a density bucket missing one widget preview, should throw naming the missing file', () => {
    const assetDir = seedAssets(BUCKETS, ['SkyWidget'])
    const resourceDir = seedResourceDir()

    expect(() => copyPreviewDrawables(assetDir, resourceDir, WIDGETS)).toThrow(
      /drawable-xxxhdpi\/todaywidget_preview\.png/,
    )
  })

  it('Given no generated assets at all, should throw pointing at the generator rather than shipping a blank picker', () => {
    const resourceDir = seedResourceDir()

    expect(() => copyPreviewDrawables(join(makeWorkDir(), 'absent'), resourceDir, WIDGETS)).toThrow(
      /generate:widget-previews/,
    )
  })

  it('Given the preview layout, should point at this widget’s own drawable and be inflatable by RemoteViews', () => {
    const layout = buildPreviewLayoutXml('TodayWidget')

    expect(layout).toContain('android:src="@drawable/todaywidget_preview"')
    expect(layout).toContain('<ImageView')
    expect(layout).toContain('android:layout_width="match_parent"')
    expect(layout).toContain('android:scaleType="fitCenter"')
  })

  it('Given two runs, should write byte-identical layouts and provider XMLs', () => {
    const resourceDir = seedResourceDir()

    writePreviewLayouts(resourceDir, WIDGETS)
    patchProviderXmls(resourceDir, WIDGETS)
    const firstLayout = readFileSync(join(resourceDir, 'layout', 'widgetpreview_skywidget.xml'), 'utf8')
    const firstProvider = readFileSync(join(resourceDir, 'xml', 'widgetprovider_skywidget.xml'), 'utf8')

    writePreviewLayouts(resourceDir, WIDGETS)
    patchProviderXmls(resourceDir, WIDGETS)

    expect(readFileSync(join(resourceDir, 'layout', 'widgetpreview_skywidget.xml'), 'utf8')).toBe(firstLayout)
    expect(readFileSync(join(resourceDir, 'xml', 'widgetprovider_skywidget.xml'), 'utf8')).toBe(firstProvider)
  })

  it('Given no provider XML on disk, should throw naming the ordering requirement rather than no-op', () => {
    const resourceDir = join(makeWorkDir(), 'res')
    mkdirSync(join(resourceDir, 'xml'), { recursive: true })

    expect(() => patchProviderXmls(resourceDir, WIDGETS)).toThrow(
      /register it before react-native-android-widget/,
    )
  })

  it('Given missing params, should throw rather than register a mod that does nothing', () => {
    expect(() => withAndroidWidgetPreviews({}, { assetDir: './assets/widget-previews' })).toThrow(
      /"widgetNames"/,
    )
    expect(() => withAndroidWidgetPreviews({}, { widgetNames: ['SkyWidget'] })).toThrow(/"assetDir"/)
  })
})
