import { describe, expect, it } from 'vitest'
import { expandSkyNoteWorstCases } from './worst-case-expansion'

const cases = expandSkyNoteWorstCases()

describe('[sky-note catalog] register audit (worst-case interpolation)', () => {
  it.each(cases)('Given $coordinate, should contain no question mark', ({ text }) => {
    expect(text).not.toContain('?')
  })
})
