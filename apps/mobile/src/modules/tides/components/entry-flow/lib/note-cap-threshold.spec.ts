import { describe, expect, it } from 'vitest'
import { DREAM_TEXT_MAX_LENGTH, REFLECTION_MAX_LENGTH } from '@tides/models'
import { noteCapSignalThreshold } from './note-cap-threshold'

describe('[noteCapSignalThreshold]', () => {
  it('Given a 500-character page, should start the signal at 450', () => {
    expect(noteCapSignalThreshold(500)).toBe(450)
  })

  it('Given the dream limit, should start the signal in its last tenth', () => {
    expect(noteCapSignalThreshold(DREAM_TEXT_MAX_LENGTH)).toBe(DREAM_TEXT_MAX_LENGTH * 0.9)
  })

  it('Given the reflection limit, should start the signal in its last tenth, not 450 characters in', () => {
    expect(noteCapSignalThreshold(REFLECTION_MAX_LENGTH)).toBe(4500)
  })
})
