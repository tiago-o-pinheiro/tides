import { resolveSkyNote } from '@tides/insights'
import { translate, type SupportedLocale } from '@tides/translations'
import { MOOD_WORD_COLOR_IDX, MOOD_WORD_KEYS } from '../../src/modules/tides/tides.layout'
import { WIDGET_PAYLOAD_VERSION, type WidgetPayload } from '../../src/modules/widget/payload.types'
import {
  resolveTodayWidgetState,
  type TodayWidgetState,
} from '../../src/modules/widget/resolve-today-widget-state'
import {
  resolveWidgetContent,
  type WidgetContent,
} from '../../src/modules/widget/resolve-widget-content'
import { PREVIEW_DAY_KEY, SKY_PREVIEW_SCENE, TODAY_PREVIEW_SCENE } from './preview-scenes'

const PREVIEW_LOCAL_HOUR = 12

const previewDayNoon = new Date(`${PREVIEW_DAY_KEY}T12:00:00.000Z`)

/**
 * The whisper is not written here — it is asked of the same catalog resolver the
 * daily sky note uses, so the sentence in the picker is one the widget can
 * actually be holding.
 */
export const resolveSkyPreviewWhisper = (locale: SupportedLocale): string => {
  const whisper = resolveSkyNote(SKY_PREVIEW_SCENE.skyNoteSelection, locale)
  if (whisper === null) {
    throw new Error(
      `[widget-previews] The sky-note catalog returned nothing for the preview scene in "${locale}". The seeded selection no longer names a family, sign or variant the catalog carries.`,
    )
  }
  return whisper
}

const buildSkyPreviewPayload = (locale: SupportedLocale, whisper: string): WidgetPayload => ({
  version: WIDGET_PAYLOAD_VERSION,
  locale,
  timeZone: 'UTC',
  southern: SKY_PREVIEW_SCENE.southern,
  today: null,
  days: [
    {
      dayKey: PREVIEW_DAY_KEY,
      skyNoteText: whisper,
      anticipationText: null,
      phaseName: null,
      moonSignName: null,
      illumination: SKY_PREVIEW_SCENE.moon.illumination,
      waxing: SKY_PREVIEW_SCENE.moon.waxing,
    },
  ],
})

/**
 * Run through `resolveWidgetContent` rather than assembled by hand: the picker
 * then shows a frame the widget's own content resolver produced, and a change to
 * how it reads a payload reaches the preview instead of silently parting from it.
 */
export const resolveSkyPreviewContent = (locale: SupportedLocale): WidgetContent =>
  resolveWidgetContent({
    payload: buildSkyPreviewPayload(locale, resolveSkyPreviewWhisper(locale)),
    renderDayKey: PREVIEW_DAY_KEY,
    localHour: PREVIEW_LOCAL_HOUR,
    now: previewDayNoon,
  })

const todayPreviewMoodIdx = (): number => {
  const moodIdx = MOOD_WORD_COLOR_IDX[TODAY_PREVIEW_SCENE.moodSlot]
  if (moodIdx === undefined) {
    throw new Error(
      `[widget-previews] Mood slot ${TODAY_PREVIEW_SCENE.moodSlot} has no orb colour. The scene names a slot the app no longer has.`,
    )
  }
  return moodIdx
}

const buildTodayPreviewPayload = (locale: SupportedLocale): WidgetPayload => ({
  version: WIDGET_PAYLOAD_VERSION,
  locale,
  timeZone: 'UTC',
  southern: false,
  days: [],
  today: {
    dayKey: PREVIEW_DAY_KEY,
    moodIdx: todayPreviewMoodIdx(),
    moodSlot: TODAY_PREVIEW_SCENE.moodSlot,
  },
})

export const resolveTodayPreviewState = (locale: SupportedLocale): TodayWidgetState =>
  resolveTodayWidgetState({
    payload: buildTodayPreviewPayload(locale),
    renderDayKey: PREVIEW_DAY_KEY,
  })

export const resolveTodayPreviewWord = (locale: SupportedLocale): string => {
  const key = MOOD_WORD_KEYS[TODAY_PREVIEW_SCENE.moodSlot]
  if (key === undefined) {
    throw new Error(
      `[widget-previews] Mood slot ${TODAY_PREVIEW_SCENE.moodSlot} has no word key. The scene names a slot the app no longer has.`,
    )
  }
  return translate({ id: key }, locale)
}
