import { describe, expect, it } from 'vitest'
import { buildMindsetExtractionRider, buildMindsetPrompt, buildMindsetSystemMessage, type MindsetPromptInput } from '../build-mindset-prompt'
import { buildReadingMindsetPrompt, buildReadingMindsetSystemMessage } from './build-reading-mindset-prompt'
import { buildReadingMindsetSystemBase } from './reading-prompt-text'

const INPUT: MindsetPromptInput = {
  locale: 'es',
  timeOfDay: 'night',
  moodWord: 'triste',
  moodIntensity: 4,
  lifeArea: null,
  signTheme: null,
  signTexture: null,
  phaseTone: null,
  weather: null,
  moment: { weekday: 'Sunday', partOfDay: 'night', localTime: '23:40', minutesFromSunrise: null, minutesFromSunset: 240 },
  sky: 'lluvia débil, 9°C, cuarto menguante',
}

describe('[buildReadingMindsetSystemMessage]', () => {
  it('Given no extraction request, should be the new mindset base alone', () => {
    expect(buildReadingMindsetSystemMessage('es')).toBe(buildReadingMindsetSystemBase('es'))
    expect(buildReadingMindsetSystemMessage('es')).not.toBe(buildMindsetSystemMessage('es'))
  })

  it('Given an extraction request, should keep the shipped rider above the new base', () => {
    expect(buildReadingMindsetSystemMessage('es', { requestExtraction: true, context: null })).toBe(
      `${buildMindsetExtractionRider()}\n\n${buildReadingMindsetSystemBase('es')}`,
    )
  })
})

describe('[buildReadingMindsetPrompt]', () => {
  it('Given recent titles and a returned-to label, should place both right after the sky', () => {
    const prompt = buildReadingMindsetPrompt(INPUT, {
      recentTitles: ['Casi medianoche', 'Un lunes temprano'],
      returningTo: 'la carta a mi hermana',
    })
    const lines = prompt.split('\n')
    const skyIndex = lines.findIndex((line) => line.startsWith('sky: '))

    expect(lines[skyIndex + 1]).toBe('returning_to: "la carta a mi hermana"')
    expect(lines[skyIndex + 2]).toBe('recent_titles: "Casi medianoche" · "Un lunes temprano"')
    expect(lines[skyIndex + 3]).toBe('inner_quality: null')
  })

  it('Given no recent titles, should equal the shipped user message line for line', () => {
    expect(buildReadingMindsetPrompt(INPUT, { recentTitles: [] })).toBe(buildMindsetPrompt(INPUT))
  })

  it('Given more than six recent titles, should send the six newest', () => {
    const titles = ['t1', 't2', 't3', 't4', 't5', 't6', 't7']
    expect(buildReadingMindsetPrompt(INPUT, { recentTitles: titles })).toContain(
      'recent_titles: "t1" · "t2" · "t3" · "t4" · "t5" · "t6"\n',
    )
  })
})
