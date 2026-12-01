import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-svg', () => ({
  default: () => null,
  Circle: () => null,
  Defs: () => null,
  Mask: () => null,
  Path: () => null,
  RadialGradient: () => null,
  Rect: () => null,
  Stop: () => null,
}))

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { translate, type SupportedLocale } from '@tides/translations'
import { SKY_PREVIEW_SCENE, TODAY_PREVIEW_SCENE } from './preview-scenes'
import {
  resolveSkyPreviewContent,
  resolveSkyPreviewWhisper,
  resolveTodayPreviewState,
  resolveTodayPreviewWord,
} from './resolve-preview-content'

const LOCALES: readonly SupportedLocale[] = ['en', 'es',  'pt-br']

describe('[resolve-preview-content]', () => {
  it('Given the seeded scene, should resolve the sky preview to the 62% waxing gibbous the spec locks', () => {
    const { moon } = resolveSkyPreviewContent('en')

    expect(moon).toEqual({ known: true, illumination: 0.62, waxing: true })
    expect(SKY_PREVIEW_SCENE.moon.illumination).toBe(0.62)
  })

  it('Given the seeded scene, should resolve a populated whisper rather than the textless state', () => {
    for (const locale of LOCALES) {
      const { text } = resolveSkyPreviewContent(locale)

      expect(text).not.toBeNull()
      expect(text?.whisper).toBe(resolveSkyPreviewWhisper(locale))
      expect(text?.whisper.length).toBeGreaterThan(0)
    }
  })

  it("Given the sky preview, should carry no mood glow — the picker never implies a user's private state", () => {
    expect(resolveSkyPreviewContent('en').glowMoodIdx).toBeNull()
  })

  it('Given the seeded scene, should resolve the today preview to a held entry at the middle mood, carrying no intensity — the picker shows the canonical orb, not a dimmed one', () => {
    const state = resolveTodayPreviewState('en')

    expect(state.held).toBe(true)
    expect(state).toMatchObject({ moodSlot: 2, moodIdx: 2, intensityFraction: null })
  })

  it('Given each locale, should take the mood word from the shipped dictionary rather than a mock-up word', () => {
    for (const locale of LOCALES) {
      expect(resolveTodayPreviewWord(locale)).toBe(
        translate({ id: `today.mood.${TODAY_PREVIEW_SCENE.moodSlot}` }, locale),
      )
    }
    expect(resolveTodayPreviewWord('en')).toBe('okay')
    expect(resolveTodayPreviewWord('pt-br')).toBe('bem')
  })
})
