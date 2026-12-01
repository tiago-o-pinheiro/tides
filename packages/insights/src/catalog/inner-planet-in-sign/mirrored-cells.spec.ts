import { describe, expect, it } from 'vitest'
import { getAllInsightTemplates } from '../../get-template'

describe('inner-planet catalog shape', () => {
  const templates = getAllInsightTemplates().filter(
    (template) => template.type === 'inner-planet-in-sign',
  )

  it('contains all 36 planet/sign combinations', () => {
    expect(templates).toHaveLength(36)
  })

  it('contains a single full copy slot with complete locale defaults', () => {
    for (const template of templates) {
      expect(Object.keys(template.copy)).toEqual(['full'])
      expect(template.copy.full?.default?.en?.trim()).toBeTruthy()
      expect(template.copy.full?.default?.es?.trim()).toBeTruthy()
      expect(template.copy.full?.default?.['pt-br']?.trim()).toBeTruthy()
    }
  })
})
