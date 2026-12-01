import { describe, expect, it } from 'vitest'
import { fnv1a } from '@tides/awareness-engine'
import { buildDailyPrompt, buildWeeklyPrompt, type DailyPromptInput, type WeeklyPromptInput } from './build-prompt'

const MOMENT = {
  weekday: 'Sunday',
  partOfDay: 'evening' as const,
  localTime: '19:40',
  minutesFromSunrise: 800,
  minutesFromSunset: 38,
}

const dailyInput = (overrides: Partial<DailyPromptInput> = {}): DailyPromptInput => ({
  locale: 'es',
  isoDate: '2026-10-25',
  intensity: 3,
  descriptor: 'triste',
  reflection: 'Llamé a mi hermana y no contestó.',
  weather: { temperatureC: 14, weatherCode: 61, cloudCoverPct: 90, precipitationMm: 1.2 },
  moonPhase: { phase: 'waxing-gibbous', illumination: 0.8 },
  themeTokens: null,
  moment: MOMENT,
  sky: null,
  sinceLast: null,
  pattern: { sameWord: null, intensityTrend: 'more', monthKeyword: null },
  ...overrides,
})

const DAILY_WITH_MOOD = [
  'Moment: domingo al anochecer, 19:40 hora local, justo después del atardecer',
  'Word they chose: "triste" — felt somewhat (3 of 5)',
  'Their reflection: "Llamé a mi hermana y no contestó."',
  'Sky: lluvia ligera, 14°C, luna gibosa creciente',
  'Their own recent pattern: las tres últimas entradas se sintieron con más fuerza que esta',
  '',
  'One title, one paragraph, about this day only. Set one Sky fact or one pattern fact beside something they wrote, with no arrow between them. Before you answer, find the sentence they could not have written and that would be false for a stranger; if it is not there, write it.',
].join('\n')

describe('[buildDailyPrompt] an entry kept with no mood', () => {
  it('Given words and no mood, should leave out the word line rather than print an empty word and a placeholder degree', () => {
    const prompt = buildDailyPrompt(dailyInput({ descriptor: '', intensity: 3, pattern: null }))

    expect(prompt).not.toContain('Word they chose')
    expect(prompt).not.toContain('""')
    expect(prompt).not.toContain('of 5)')
    expect(prompt).toContain('Their reflection: "Llamé a mi hermana y no contestó."')
  })

  it('Given a descriptor of spaces only, should leave out the word line too', () => {
    expect(buildDailyPrompt(dailyInput({ descriptor: '   ', pattern: null }))).not.toContain('Word they chose')
  })

  it('Given words and no mood, should carry every other line exactly as an entry with a mood does', () => {
    const withMood = buildDailyPrompt(dailyInput({ pattern: null }))
    const moodLess = buildDailyPrompt(dailyInput({ descriptor: '', pattern: null }))

    expect(moodLess).toBe(withMood.replace('Word they chose: "triste" — felt somewhat (3 of 5)\n', ''))
  })

  it('Given an entry with a mood, should build the prompt byte for byte as before', () => {
    expect(buildDailyPrompt(dailyInput())).toBe(DAILY_WITH_MOOD)
  })
})

const weeklyInput = (overrides: Partial<WeeklyPromptInput> = {}): WeeklyPromptInput => ({
  isoStart: '2026-10-19',
  isoEnd: '2026-10-25',
  avgIntensity: 4,
  daysWithEntries: 2,
  entries: [
    { isoDate: '2026-10-25', intensity: 4, descriptor: 'triste', reflection: 'Llamé a mi hermana.', weather: null, moonPhase: null, themeTokens: null },
    { isoDate: '2026-10-21', intensity: 4, descriptor: 'cansado', reflection: '', weather: null, moonPhase: null, themeTokens: null },
  ],
  ...overrides,
})

const WEEKLY_WITH_MOOD_HASH = 2710197675

describe('[buildWeeklyPrompt] a week holding an entry kept with no mood', () => {
  it('Given an entry with words and no mood, should list its day and words with no degree and no empty word', () => {
    const prompt = buildWeeklyPrompt(
      weeklyInput({
        entries: [
          { isoDate: '2026-10-25', intensity: 3, descriptor: '', reflection: 'Llamé a mi hermana.', weather: null, moonPhase: null, themeTokens: null },
          { isoDate: '2026-10-21', intensity: 4, descriptor: 'cansado', reflection: '', weather: null, moonPhase: null, themeTokens: null },
        ],
      }),
    )

    expect(prompt).toContain('  - 2026-10-25\n    reflection: "Llamé a mi hermana."')
    expect(prompt).toContain('  - 2026-10-21 | felt a lot (4 of 5) | "cansado"')
    expect(prompt).not.toContain('felt somewhat (3 of 5)')
    expect(prompt).not.toContain('""')
  })

  it('Given a week where no entry holds a mood, should carry no register line drawn from a degree nobody chose', () => {
    const prompt = buildWeeklyPrompt(
      weeklyInput({
        avgIntensity: null,
        entries: [
          { isoDate: '2026-10-25', intensity: 3, descriptor: '', reflection: 'Llamé a mi hermana.', weather: null, moonPhase: null, themeTokens: null },
          { isoDate: '2026-10-21', intensity: 3, descriptor: '', reflection: 'Dormí poco.', weather: null, moonPhase: null, themeTokens: null },
        ],
      }),
    )

    expect(prompt).not.toContain('Register:')
    expect(prompt).not.toContain('of 5)')
    expect(prompt).toContain('Days the user wrote: 2 of 7.\nThe shape of the week:')
  })

  it('Given a week of entries with a mood, should build the prompt byte for byte as before', () => {
    const prompt = buildWeeklyPrompt(weeklyInput())

    expect(prompt).toContain('Register: this was a week felt with full weight')
    expect(prompt).toContain('  - 2026-10-25 | felt a lot (4 of 5) | "triste"\n    reflection: "Llamé a mi hermana."')
    expect(fnv1a(prompt)).toBe(WEEKLY_WITH_MOOD_HASH)
  })
})
