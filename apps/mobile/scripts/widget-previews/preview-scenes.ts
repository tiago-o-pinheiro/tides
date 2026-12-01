import type { SkyNoteSelection } from '@tides/astro'
import type { SupportedLocale } from '@tides/translations'
import { SKY_WIDGET_NAME } from '../../src/modules/widget/sky-widget-config'
import { TODAY_WIDGET_NAME } from '../../src/modules/widget/today-widget-config'

export type PreviewLocale = { locale: SupportedLocale; resourceQualifier: string | null }

export const PREVIEW_DAY_KEY = '2026-01-01'

/**
 * `resourceQualifier: null` is Android's unqualified default bucket, which is
 * where English lives — the same arrangement `with-android-widget-strings`
 * already uses for the picker's name and description.
 */
export const PREVIEW_LOCALES: readonly PreviewLocale[] = [
  { locale: 'en', resourceQualifier: null },
  { locale: 'es', resourceQualifier: 'es' },
  { locale: 'pt-br', resourceQualifier: 'pt-rBR' },
]

/**
 * A populated day, never an idle one: the picker is where a stranger decides
 * whether this widget is worth a home-screen cell, and an empty frame answers
 * nothing. The moon glow stays off — it only ever means "this person checked in
 * today", and a preview has no business implying a private state, or a state
 * the stranger has to reach.
 */
export const SKY_PREVIEW_SCENE = {
  widgetName: SKY_WIDGET_NAME,
  cells: { width: 4, height: 2 },
  moon: { known: true, illumination: 0.62, waxing: true },
  southern: false,
  glowMoodIdx: null,
  skyNoteSelection: {
    dayKey: PREVIEW_DAY_KEY,
    family: 'moon-passage',
    eventKey: 'moon-passage',
    variantIndex: 0,
    variables: { sign: 'pisces', tide: 'waxing' },
    glyphs: {},
  },
} as const satisfies {
  widgetName: string
  cells: { width: number; height: number }
  moon: { known: true; illumination: number; waxing: boolean }
  southern: boolean
  glowMoodIdx: null
  skyNoteSelection: SkyNoteSelection
}

/**
 * Held, at the middle mood, and carrying no intensity at all: the picker shows
 * the orb as the design draws it — full opacity, base diameter — not one day's
 * reading dimmed to its own strength. The widget's intensity influence is
 * untouched; this scene simply gives it nothing to read.
 */
export const TODAY_PREVIEW_SCENE = {
  widgetName: TODAY_WIDGET_NAME,
  cells: { width: 2, height: 2 },
  moodSlot: 2,
} as const
