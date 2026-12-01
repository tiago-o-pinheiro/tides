import { describe, expect, it } from 'vitest'
import { getCopy } from '../../get-copy'
import {
  mercuryRetrogradeMidRx,
  mercuryRetrogradePostShadow,
  mercuryRetrogradePreShadow,
  mercuryRetrogradeStationingDirect,
  mercuryRetrogradeStationingRx,
} from './mercury-retrograde'

const TEMPLATES = [
  mercuryRetrogradePreShadow,
  mercuryRetrogradeStationingRx,
  mercuryRetrogradeMidRx,
  mercuryRetrogradeStationingDirect,
  mercuryRetrogradePostShadow,
] as const

describe('mercury-retrograde catalog', () => {
  for (const template of TEMPLATES) {
    it(`${template.station} provides full copy in every locale`, () => {
      expect(Object.keys(template.copy)).toEqual(['full'])
      for (const lang of ['en', 'es', 'pt-br'] as const) {
        expect(getCopy(template, 'full', lang)).toBeTruthy()
      }
    })
  }

  it('does not resolve historical lower-tier requests', () => {
    expect(getCopy(mercuryRetrogradeMidRx, 'half', 'en')).toBeUndefined()
    expect(getCopy(mercuryRetrogradeMidRx, 'minimal', 'en')).toBeUndefined()
  })
})
