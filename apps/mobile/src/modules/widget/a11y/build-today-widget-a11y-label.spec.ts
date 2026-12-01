import { describe, expect, it } from 'vitest'
import { dictionaries, SUPPORTED_LOCALES } from '@tides/translations'
import { buildTodayWidgetA11yLabel } from './build-today-widget-a11y-label'

describe('[buildTodayWidgetA11yLabel]', () => {
  it('Given a held entry, should announce the mood word alone — nothing else on the widget is content', () => {
    expect(buildTodayWidgetA11yLabel('a gusto', true, 'es')).toBe('a gusto')
  })

  it('Given no entry, should announce plainly that there is none, in every shipped locale', () => {
    for (const locale of SUPPORTED_LOCALES) {
      expect(buildTodayWidgetA11yLabel(null, false, locale)).toBe(
        dictionaries[locale]['widget.today.a11y.unheld'],
      )
    }
  })


  it('Given a held entry whose word is unknown (an older payload), should fall back to the neutral tap hint rather than claim there is no entry', () => {
    const label = buildTodayWidgetA11yLabel(null, true, 'es')

    expect(label).toBe(dictionaries.es['widget.a11y.tap-hint'])
  })
})
