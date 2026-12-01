/**
 * The OS is the only thing that can redraw a widget while the app is not
 * running: every `requestSkyWidgetUpdate` / `requestTodayWidgetUpdate` call site
 * lives inside a React hook, and the app schedules no background work of any
 * kind — no WorkManager, no AlarmManager, no background fetch, no registered
 * task. `react-native-android-widget` writes this number verbatim into
 * `android:updatePeriodMillis`, where 0 means the OS never invokes the task
 * handler, so a 0 here freezes both widgets on the last frame the app drew: a
 * Saturday check-in would hold Saturday's orb and mood word through an unopened
 * Sunday and beyond, and the 7-day payload horizon would be dead weight.
 * The 6-hour posture is the analyzed one — see
 * `.claude/design/widget-share-notifications-tech-plan.md` §1.3 and
 * `docs/vault/30 Architecture/Widget & Share Card.md`.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SKY_WIDGET_NAME } from './sky-widget-config'
import { TODAY_WIDGET_NAME } from './today-widget-config'

const SIX_HOURS_MS = 6 * 60 * 60 * 1000

type AndroidWidgetProvider = { name: string; updatePeriodMillis: number }

type AndroidWidgetPlugin = [
  'react-native-android-widget',
  { widgets: readonly AndroidWidgetProvider[] },
]

const isAndroidWidgetPlugin = (plugin: unknown): plugin is AndroidWidgetPlugin =>
  Array.isArray(plugin) && plugin[0] === 'react-native-android-widget'

const APP_JSON_PATH = new URL('../../../app.json', import.meta.url).pathname

const androidWidgetProviders = (): readonly AndroidWidgetProvider[] => {
  const appConfig = JSON.parse(readFileSync(APP_JSON_PATH, 'utf8')) as {
    expo: { plugins: readonly unknown[] }
  }

  return appConfig.expo.plugins.find(isAndroidWidgetPlugin)![1].widgets
}

const updatePeriodOf = (widgetName: string): number =>
  androidWidgetProviders().find((provider) => provider.name === widgetName)!.updatePeriodMillis

describe('[app.json] android widget refresh cadence', () => {
  it('Given nothing in the app schedules background work, should leave the sky widget on the six-hour OS period — at 0 the task handler is never invoked and yesterday’s whisper stays on the home screen until the app is opened', () => {
    expect(updatePeriodOf(SKY_WIDGET_NAME)).toBe(SIX_HOURS_MS)
  })

  it('Given nothing in the app schedules background work, should leave the Today widget on the same six-hour period — at 0 a Saturday check-in holds Saturday’s orb and mood word through an unopened Sunday', () => {
    expect(updatePeriodOf(TODAY_WIDGET_NAME)).toBe(SIX_HOURS_MS)
  })

  it('Given a widget declared later, should not be able to ship on a period the OS never fires either — the offending provider is named here rather than found frozen on a home screen', () => {
    const neverRefreshed = androidWidgetProviders()
      .filter((provider) => provider.updatePeriodMillis <= 0)
      .map((provider) => provider.name)

    expect(neverRefreshed).toEqual([])
  })
})
