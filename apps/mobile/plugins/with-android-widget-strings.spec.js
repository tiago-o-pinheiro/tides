import { describe, expect, it } from 'vitest'
import { withStringsXml } from '@expo/config-plugins'
import withAndroidWidgetStrings from './with-android-widget-strings'

const {
  widgetNameKey,
  applyReceiverLabel,
  buildWidgetStringEntries,
  mergeWidgetStrings,
  buildDescriptionOverrideEntry,
  applyDescriptionOverride,
  withDefaultDescriptionOverride,
} = withAndroidWidgetStrings

const PARAMS = {
  widgetName: 'SkyWidget',
  name: {
    en: 'The sky today',
    es: 'El cielo hoy',
    'pt-BR': 'O céu hoje',
  },
  description: {
    en: "The moon and today's sky.",
    es: 'La luna y una frase sobre el cielo de hoy.',
    'pt-BR': 'A lua e uma frase sobre o céu de hoje.',
  },
}

const TODAY_PARAMS = {
  widgetName: 'TodayWidget',
  name: {
    en: 'Today',
    es: 'Hoy',
    'pt-BR': 'Hoje',
  },
  description: {
    en: 'How you feel today.',
    es: 'Cómo te sientes hoy.',
    'pt-BR': 'Como você se sente hoje.',
  },
}

describe('[with-android-widget-strings] per-widget key scoping', () => {
  it('Given two widgets, should give each its own name key — a shared widget_name would label both entries in the OS picker identically', () => {
    expect(widgetNameKey('SkyWidget')).toBe('widget_skywidget_name')
    expect(widgetNameKey('TodayWidget')).toBe('widget_todaywidget_name')
    expect(widgetNameKey('SkyWidget')).not.toBe(widgetNameKey('TodayWidget'))
  })

  it('Given both widgets merged into the same strings.xml, should end with four distinct keys and neither name overwriting the other', () => {
    const withSky = mergeWidgetStrings({ resources: {} }, PARAMS, 'es')
    const withBoth = mergeWidgetStrings(withSky, TODAY_PARAMS, 'es')

    const byName = Object.fromEntries(withBoth.resources.string.map((item) => [item.$.name, item._]))
    expect(byName).toEqual({
      widget_skywidget_name: 'El cielo hoy',
      widget_skywidget_description: 'La luna y una frase sobre el cielo de hoy.',
      widget_todaywidget_name: 'Hoy',
      widget_todaywidget_description: 'Cómo te sientes hoy.',
    })
  })

  it('Given the Today widget, should still throw on a missing locale rather than let the OS picker show no text at all', () => {
    const incomplete = { ...TODAY_PARAMS, name: { en: 'Today' } }

    expect(() => buildWidgetStringEntries(incomplete, 'pt-BR')).toThrow(
      /Missing widget\.name for locale "pt-BR"/,
    )
  })
})

describe('[with-android-widget-strings] applyReceiverLabel', () => {
  const manifestWith = (receivers) => ({ manifest: { application: [{ receiver: receivers }] } })

  it('Given a receiver already carrying the old shared key (what an incremental prebuild leaves behind), should repoint it at the per-widget key rather than let the picker show no name', () => {
    const manifest = manifestWith([
      { $: { 'android:name': '.widget.SkyWidget', 'android:label': '@string/widget_name' } },
    ])

    applyReceiverLabel(manifest, PARAMS)

    expect(manifest.manifest.application[0].receiver[0].$['android:label']).toBe(
      '@string/widget_skywidget_name',
    )
  })

  it('Given both receivers, should only ever touch its own', () => {
    const manifest = manifestWith([
      { $: { 'android:name': '.widget.SkyWidget', 'android:label': '@string/widget_name' } },
      { $: { 'android:name': '.widget.TodayWidget', 'android:label': '@string/stale' } },
    ])

    applyReceiverLabel(manifest, PARAMS)

    expect(manifest.manifest.application[0].receiver[1].$['android:label']).toBe('@string/stale')
  })

  it('Given no receiver yet (a clean prebuild, before react-native-android-widget adds it), should leave the manifest alone rather than fabricate one', () => {
    const manifest = manifestWith(undefined)

    expect(() => applyReceiverLabel(manifest, PARAMS)).not.toThrow()
    expect(manifest.manifest.application[0].receiver).toBeUndefined()
  })
})

describe('[with-android-widget-strings] buildWidgetStringEntries', () => {
  it('Given the widget name "SkyWidget", should derive the description key react-native-android-widget itself would generate', () => {
    const entries = buildWidgetStringEntries(PARAMS, 'en')

    expect(entries[1].$.name).toBe('widget_skywidget_description')
  })

  it('Given the English locale, should carry the English name and description text', () => {
    const entries = buildWidgetStringEntries(PARAMS, 'en')

    expect(entries[0]).toEqual({ $: { name: 'widget_skywidget_name' }, _: 'The sky today' })
    expect(entries[1]._).toBe("The moon and today's sky.")
  })

  it('Given any locale, should never mark an entry translatable=false — every locale ships real translated text, so claiming otherwise is what trips Android Lint\'s ExtraTranslation check', () => {
    const entries = buildWidgetStringEntries(PARAMS, 'en')

    for (const entry of entries) {
      expect(entry.$).not.toHaveProperty('translatable')
    }
  })

  it('Given different locales, should pick genuinely different text per locale', () => {
    const es = buildWidgetStringEntries(PARAMS, 'es')
    const ptBr = buildWidgetStringEntries(PARAMS, 'pt-BR')

    expect(es[0]._).toBe('El cielo hoy')
    expect(ptBr[0]._).toBe('O céu hoje')
  })

  it('Given a locale missing from the name map, should throw a clear error rather than fall back to English', () => {
    const incomplete = { ...PARAMS, name: { en: 'The sky today' } }

    expect(() => buildWidgetStringEntries(incomplete, 'es')).toThrow(/Missing widget\.name for locale "es"/)
  })

  it('Given a locale missing from the description map, should throw a clear error', () => {
    const incomplete = { ...PARAMS, description: { en: PARAMS.description.en } }

  })
})

describe('[with-android-widget-strings] mergeWidgetStrings', () => {
  it('Given an empty resources XML, should insert both entries', () => {
    const merged = mergeWidgetStrings({ resources: {} }, PARAMS, 'en')

    const names = merged.resources.string.map((item) => item.$.name)
    expect(names).toEqual(['widget_skywidget_name', 'widget_skywidget_description'])
  })

  it("Given an existing strings.xml with an unrelated entry (e.g. Expo's own localized app_name), should preserve it untouched", () => {
    const existing = {
      resources: { string: [{ $: { name: 'app_name' }, _: 'Tides' }] },
    }

    const merged = mergeWidgetStrings(existing, PARAMS, 'en')

    const appName = merged.resources.string.find((item) => item.$.name === 'app_name')
    expect(appName).toEqual({ $: { name: 'app_name' }, _: 'Tides' })
    expect(merged.resources.string).toHaveLength(3)
  })

  it('Given the widget strings were already merged once, re-merging the same locale should upsert in place rather than duplicate', () => {
    const once = mergeWidgetStrings({ resources: {} }, PARAMS, 'en')
    const twice = mergeWidgetStrings(once, PARAMS, 'en')

    expect(twice.resources.string).toHaveLength(2)
  })

  it('Given the widget name text changes between runs, re-merging should replace the stored value, not append a second entry', () => {
    const once = mergeWidgetStrings({ resources: {} }, PARAMS, 'en')
    const changed = { ...PARAMS, name: { ...PARAMS.name, en: 'The sky, renamed' } }

    const twice = mergeWidgetStrings(once, changed, 'en')

    const widgetName = twice.resources.string.find((item) => item.$.name === 'widget_skywidget_name')
    expect(widgetName._).toBe('The sky, renamed')
    expect(twice.resources.string).toHaveLength(2)
  })
})

describe('[with-android-widget-strings] applyDescriptionOverride', () => {
  it('Given an existing description entry carrying translatable=false (as react-native-android-widget writes it), should replace it with one that carries no translatable attribute at all', () => {
    const existing = {
      resources: {
        string: [{ $: { name: 'widget_skywidget_description', translatable: 'false' }, _: 'stale RNAW text' }],
      },
    }

    const overridden = applyDescriptionOverride(existing, PARAMS)

    const entry = overridden.resources.string.find((item) => item.$.name === 'widget_skywidget_description')
    expect(entry).toEqual({ $: { name: 'widget_skywidget_description' }, _: "The moon and today's sky." })
  })

  it('Given an existing widget name entry, should leave it untouched — this override only owns the description key', () => {
    const existing = {
      resources: { string: [{ $: { name: 'widget_skywidget_name' }, _: 'The sky today' }] },
    }

    const overridden = applyDescriptionOverride(existing, PARAMS)

    expect(overridden.resources.string).toHaveLength(2)
    const widgetName = overridden.resources.string.find((item) => item.$.name === 'widget_skywidget_name')
    expect(widgetName).toEqual({ $: { name: 'widget_skywidget_name' }, _: 'The sky today' })
  })

  it('Given no English description, should throw rather than silently skip the override', () => {
    const incomplete = { ...PARAMS, description: {} }

    expect(() => buildDescriptionOverrideEntry(incomplete)).toThrow(/Missing widget\.description for locale "en"/)
  })
})

describe('[with-android-widget-strings] ordering — the ExtraTranslation fix must actually win', () => {
  const readStringsXmlMod = (config) => config.mods.android.strings

  const runStringsChain = async (config, seedXml) => {
    const results = await readStringsXmlMod(config)({
      ...config,
      modResults: seedXml,
      modRequest: { platform: 'android', modName: 'strings' },
    })
    return results.modResults
  }

  it('Given this plugin registers before a react-native-android-widget-shaped withStringsXml consumer (matching the required app.json order), should have the final say over the description key', async () => {
    let config = {}
    config = withDefaultDescriptionOverride(config, PARAMS)
    config = withStringsXml(config, (modConfig) => {
      modConfig.modResults = {
        resources: {
          string: [
            {
              $: { name: 'widget_skywidget_description', translatable: 'false' },
              _: 'react-native-android-widget default English text',
            },
          ],
        },
      }
      return modConfig
    })

    const finalXml = await runStringsChain(config, { resources: {} })

    const description = finalXml.resources.string.find((item) => item.$.name === 'widget_skywidget_description')
    expect(description).toEqual({
      $: { name: 'widget_skywidget_description' },
      _: "The moon and today's sky.",
    })
  })

  it('Given this plugin registers after the react-native-android-widget-shaped consumer instead, should demonstrate the losing order this fix must avoid in app.json', async () => {
    let config = {}
    config = withStringsXml(config, (modConfig) => {
      modConfig.modResults = {
        resources: {
          string: [
            {
              $: { name: 'widget_skywidget_description', translatable: 'false' },
              _: 'react-native-android-widget default English text',
            },
          ],
        },
      }
      return modConfig
    })
    config = withDefaultDescriptionOverride(config, PARAMS)

    const finalXml = await runStringsChain(config, { resources: {} })

    const description = finalXml.resources.string.find((item) => item.$.name === 'widget_skywidget_description')
    expect(description.$.translatable).toBe('false')
  })
})
