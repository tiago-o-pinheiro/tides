import { describe, expect, it } from 'vitest'
import type { SupportedLocale } from '@tides/translations'
import { buildDailyPrompt, buildSystemMessage, type DailyPromptInput } from './build-prompt'
import { buildMindsetPrompt, buildMindsetSystemMessage, type MindsetPromptInput } from './build-mindset-prompt'

const ALL_LOCALES: readonly SupportedLocale[] = ['en', 'es',  'pt-br']

const dailyInput = (overrides: Partial<DailyPromptInput> = {}): DailyPromptInput => ({
  isoDate: '2026-08-07',
  intensity: 4,
  descriptor: 'inquieto',
  reflection: 'the day would not settle',
  weather: { temperatureC: 24, weatherCode: 3, cloudCoverPct: 80, precipitationMm: 0 },
  moonPhase: { phase: 'waning-gibbous', illumination: 0.7 },
  themeTokens: { lifeArea: 'home and family', signTheme: 'tending', phaseTone: 'releasing' },
  ...overrides,
})

const mindsetInput = (
  locale: SupportedLocale,
  overrides: Partial<MindsetPromptInput> = {},
): MindsetPromptInput => ({
  locale,
  timeOfDay: 'evening',
  moodWord: 'quiet',
  moodIntensity: 2,
  lifeArea: 'work',
  signTheme: 'steadying',
  signTexture: 'grounded',
  phaseTone: 'settling',
  weather: 'clear and cool',
  ...overrides,
})

describe('[free-path byte-identity guard]', () => {
  it.each(ALL_LOCALES)(
    'Given %s, buildSystemMessage should match its stored snapshot',
    (locale) => {
      expect(buildSystemMessage(locale)).toMatchSnapshot()
    },
  )

  it('Given the free-path fixture, buildDailyPrompt should match its stored snapshot', () => {
    expect(buildDailyPrompt(dailyInput())).toMatchSnapshot()
  })

  it('Given an empty reflection, buildDailyPrompt should match its stored snapshot', () => {
    expect(buildDailyPrompt(dailyInput({ reflection: '  ' }))).toMatchSnapshot()
  })

  it('Given no weather, buildDailyPrompt should match its stored snapshot', () => {
    expect(buildDailyPrompt(dailyInput({ weather: null }))).toMatchSnapshot()
  })

  it('Given no theme tokens, buildDailyPrompt should match its stored snapshot', () => {
    expect(buildDailyPrompt(dailyInput({ themeTokens: null }))).toMatchSnapshot()
  })

  it.each(ALL_LOCALES)(
    'Given %s, buildMindsetSystemMessage should match its stored snapshot',
    (locale) => {
      expect(buildMindsetSystemMessage(locale)).toMatchSnapshot()
    },
  )

  it.each(ALL_LOCALES)(
    'Given %s, buildMindsetPrompt should match its stored snapshot',
    (locale) => {
      expect(buildMindsetPrompt(mindsetInput(locale))).toMatchSnapshot()
    },
  )

  it('Given thin tokens (all nullable fields null), buildMindsetPrompt should match its stored snapshot', () => {
    expect(
      buildMindsetPrompt(
        mindsetInput('en', { lifeArea: null, signTheme: null, phaseTone: null, weather: null }),
      ),
    ).toMatchSnapshot()
  })
})
