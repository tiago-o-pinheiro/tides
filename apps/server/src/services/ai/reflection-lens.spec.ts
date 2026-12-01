import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import { buildLensBlock, readReflectionLens, type ReflectionLens } from './reflection-lens'

describe('[readReflectionLens]', () => {
  it.each(Models.REFLECTION_LENSES)('Given %s, should round-trip unchanged', (lens) => {
    expect(readReflectionLens(lens)).toBe(lens)
  })

  it.each([null, undefined, '', 'GESTALT', 'jungian', 42, {}])(
    'Given %j, should default to gestalt',
    (value) => {
      expect(readReflectionLens(value)).toBe('gestalt')
    },
  )
})

const NON_DEFAULT_LENSES: readonly Exclude<ReflectionLens, 'gestalt'>[] = [
  'psychoanalysis',
  'cbt',
  'neo-spiritual',
]

describe('[buildLensBlock]', () => {
  it.each(NON_DEFAULT_LENSES)('Given %s, should match its stored snapshot', (lens) => {
    expect(buildLensBlock(lens)).toMatchSnapshot()
  })

  it("Given 'gestalt', should return null", () => {
    expect(buildLensBlock('gestalt')).toBeNull()
  })

  it('Given undefined, should return null', () => {
    expect(buildLensBlock(undefined)).toBeNull()
  })

  it.each(NON_DEFAULT_LENSES)(
    'Given %s, should open with "The stance: " and not end with a newline',
    (lens) => {
      const block = buildLensBlock(lens)

      expect(block).not.toBeNull()
      expect(block?.startsWith('The stance: ')).toBe(true)
      expect(block?.endsWith('\n')).toBe(false)
    },
  )
})
