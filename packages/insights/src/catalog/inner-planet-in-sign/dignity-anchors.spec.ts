import { describe, expect, it } from 'vitest'
import { getCopy } from '../../get-copy'
import { getInsightTemplate } from '../../get-template'
import { extractSignOpener } from '../../stitch-composer'
import { marsInAries, marsInCapricorn, marsInLibra } from './mars'
import { mercuryInGemini, mercuryInVirgo } from './mercury'
import {
  venusInLibra,
  venusInPisces,
  venusInScorpio,
  venusInTaurus,
} from './venus'

const ANCHORS = [
  mercuryInGemini,
  mercuryInVirgo,
  venusInTaurus,
  venusInLibra,
  venusInScorpio,
  venusInPisces,
  marsInAries,
  marsInLibra,
  marsInCapricorn,
] as const

describe('inner-planet full-copy anchors', () => {
  for (const template of ANCHORS) {
    it(`${template.id} has a usable full default in every language`, () => {
      expect(Object.keys(template.copy)).toEqual(['full'])
      expect(template.copy.full?.default?.en?.trim()).toBeTruthy()
      expect(template.copy.full?.default?.es?.trim()).toBeTruthy()
      expect(template.copy.full?.default?.['pt-br']?.trim()).toBeTruthy()
    })
  }

  it('keeps a parseable opener for the house composer', () => {
    const body = mercuryInVirgo.copy.full?.default?.en ?? ''
    expect(extractSignOpener(body)).toBe(
      'With Mercury in Virgo affecting daily routines, you may take extra care with words.',
    )
  })

  it('rejects historical lower-tier copy requests', () => {
    const template = getInsightTemplate('inner-planet-mars-in-capricorn')!
    expect(getCopy(template, 'full', 'en')).toBe(
      marsInCapricorn.copy.full?.default?.en,
    )
    expect(getCopy(template, 'half', 'en')).toBeUndefined()
    expect(getCopy(template, 'minimal', 'en')).toBeUndefined()
  })
})
