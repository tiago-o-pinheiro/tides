import { describe, expect, it } from 'vitest'
import { buildDailyReadingPrompt, type DailyReadingPromptInput } from './build-reading-prompt'
import { dailyReadingClosingTail } from './reading-prompt-text'

const readingInput = (overrides: Partial<DailyReadingPromptInput> = {}): DailyReadingPromptInput => ({
  locale: 'es',
  descriptor: 'triste',
  intensity: 3,
  reflection: 'Llamé a mi hermana y no contestó.',
  weather: { temperatureC: 14, weatherCode: 61, cloudCoverPct: 90, precipitationMm: 1.2 },
  moonPhase: { phase: 'waxing-gibbous', illumination: 0.8 },
  moment: {
    weekday: 'Sunday',
    partOfDay: 'evening',
    localTime: '19:40',
    minutesFromSunrise: 800,
    minutesFromSunset: 38,
  },
  sky: null,
  earlier: [],
  recentReadings: [],
  ...overrides,
})

const READING_WITH_MOOD = [
  'Moment: domingo al anochecer, 19:40 hora local, justo después del atardecer',
  'Word they chose: "triste" — felt somewhat (3 of 5)',
  'Size: short',
  'Sky: lluvia ligera, 14°C, luna gibosa creciente',
  '',
  'Today they wrote:',
  '<<<',
  'Llamé a mi hermana y no contestó.',
  '>>>',
  '',
  dailyReadingClosingTail('es'),
].join('\n')

describe('[buildDailyReadingPrompt] an entry kept with no mood', () => {
  it('Given words and no mood, should leave out the word line rather than print an empty word and a placeholder degree', () => {
    const prompt = buildDailyReadingPrompt(readingInput({ descriptor: '' }))

    expect(prompt).not.toContain('Word they chose')
    expect(prompt).not.toContain('""')
    expect(prompt).not.toContain('of 5)')
    expect(prompt.startsWith('Moment: domingo al anochecer, 19:40 hora local, justo después del atardecer\nSize: short\n')).toBe(true)
  })

  it('Given words and no mood, should carry every other line exactly as an entry with a mood does', () => {
    expect(buildDailyReadingPrompt(readingInput({ descriptor: '   ' }))).toBe(
      READING_WITH_MOOD.replace('Word they chose: "triste" — felt somewhat (3 of 5)\n', ''),
    )
  })

  it('Given an entry with a mood, should build the prompt byte for byte as before', () => {
    expect(buildDailyReadingPrompt(readingInput())).toBe(READING_WITH_MOOD)
  })
})
