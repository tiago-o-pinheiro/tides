import { describe, expect, it } from 'vitest'
import { buildMindsetPrompt, type MindsetPromptInput } from './build-mindset-prompt'
import { buildReadingMindsetPrompt } from './reading/build-reading-mindset-prompt'

const mindsetInput = (overrides: Partial<MindsetPromptInput> = {}): MindsetPromptInput => ({
  locale: 'es',
  timeOfDay: 'evening',
  moodWord: 'triste',
  moodIntensity: 3,
  lifeArea: null,
  signTheme: null,
  signTexture: null,
  phaseTone: 'creciendo',
  weather: null,
  moment: {
    weekday: 'Sunday',
    partOfDay: 'evening',
    localTime: '19:40',
    minutesFromSunrise: 800,
    minutesFromSunset: 38,
  },
  sky: 'lluvia, 14°C',
  ...overrides,
})

const MINDSET_WITH_MOOD = [
  'mood_word: "triste"',
  'mood_intensity: felt somewhat (3 of 5)',
  'time_of_day: evening',
  'moment: domingo al anochecer, 19:40 hora local, justo después del atardecer',
  'sky: lluvia, 14°C',
  'inner_quality: null',
  'life_area: null',
  'phase_tone: "creciendo"',
].join('\n')

const MINDSET_WITH_NO_MOOD = [
  'time_of_day: evening',
  'moment: domingo al anochecer, 19:40 hora local, justo después del atardecer',
  'sky: lluvia, 14°C',
  'inner_quality: null',
  'life_area: null',
  'phase_tone: "creciendo"',
].join('\n')

describe('[buildMindsetPrompt] an entry kept with no mood', () => {
  it('Given no mood word, should leave out the mood lines rather than print an empty word and a placeholder degree', () => {
    expect(buildMindsetPrompt(mindsetInput({ moodWord: '' }))).toBe(MINDSET_WITH_NO_MOOD)
  })

  it('Given a mood word, should build the prompt byte for byte as before', () => {
    expect(buildMindsetPrompt(mindsetInput())).toBe(MINDSET_WITH_MOOD)
  })
})

describe('[buildReadingMindsetPrompt] an entry kept with no mood', () => {
  it('Given no mood word, should leave out the mood lines rather than print an empty word and a placeholder degree', () => {
    expect(buildReadingMindsetPrompt(mindsetInput({ moodWord: '  ' }), { recentTitles: [] })).toBe(MINDSET_WITH_NO_MOOD)
  })

  it('Given a mood word, should build the prompt byte for byte as before', () => {
    expect(buildReadingMindsetPrompt(mindsetInput(), { recentTitles: [] })).toBe(MINDSET_WITH_MOOD)
  })
})
