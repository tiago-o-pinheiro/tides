import { describe, expect, it } from 'vitest'
import { buildExtractionPrompt } from './build-extraction-prompt'

describe('[buildExtractionPrompt] an entry kept with no mood', () => {
  it('Given words and no mood, should leave out the picked-word line rather than print an empty word and a placeholder degree', () => {
    const prompt = buildExtractionPrompt({
      descriptor: '',
      intensity: 3,
      reflection: 'Llamé a mi hermana y no contestó.',
      writtenIn: 'es',
    })

    expect(prompt).toBe('They write in: Spanish (es-ES)\nTheir reflection: "Llamé a mi hermana y no contestó."')
  })

  it('Given an entry with a mood, should build the prompt byte for byte as before', () => {
    const prompt = buildExtractionPrompt({
      descriptor: 'triste',
      intensity: 3,
      reflection: 'Llamé a mi hermana y no contestó.',
      writtenIn: 'es',
    })

    expect(prompt).toBe(
      'They write in: Spanish (es-ES)\nWord the user picked: "triste" — felt somewhat (3 of 5)\nTheir reflection: "Llamé a mi hermana y no contestó."',
    )
  })
})
