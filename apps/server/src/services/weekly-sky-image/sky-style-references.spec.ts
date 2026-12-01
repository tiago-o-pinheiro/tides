import { describe, expect, it } from 'vitest'
import { loadSkyStyleReferences } from './sky-style-references'

describe('[loadSkyStyleReferences]', () => {
  it('Given the shipped assets folder, should load two WebP references', async () => {
    const references = await loadSkyStyleReferences()

    expect(references).toHaveLength(2)
    for (const reference of references) {
      expect(reference.subarray(0, 4).toString('ascii')).toBe('RIFF')
      expect(reference.subarray(8, 12).toString('ascii')).toBe('WEBP')
    }
  })
})
