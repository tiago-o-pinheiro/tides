import { describe, expect, it } from 'vitest'
import {
  chartRulerFor,
  cuspNeighbour,
  elementOf,
  signGlyphFor,
  sunMoonRelationship,
} from './natal-vocab'

describe('[natal-vocab] sign glyph', () => {
  it.each([
    ['Aries', 'aries'],
    ['Taurus', 'taurus'],
    ['Gemini', 'gemini'],
    ['Cancer', 'cancer'],
    ['Leo', 'leo'],
    ['Virgo', 'virgo'],
    ['Libra', 'libra'],
    ['Scorpio', 'scorpio'],
    ['Sagittarius', 'sagittarius'],
    ['Capricorn', 'capricorn'],
    ['Aquarius', 'aquarius'],
    ['Pisces', 'pisces'],
  ] as const)('Given %s, should select the established %s glyph', (sign, glyph) => {
    expect(signGlyphFor(sign)).toBe(glyph)
  })
})

describe('[natal-vocab] modern chart ruler', () => {
  it.each([
    ['Aries', 'mars'],
    ['Taurus', 'venus'],
    ['Gemini', 'mercury'],
    ['Cancer', 'moon'],
    ['Leo', 'sun'],
    ['Virgo', 'mercury'],
    ['Libra', 'venus'],
    ['Scorpio', 'pluto'],
    ['Sagittarius', 'jupiter'],
    ['Capricorn', 'saturn'],
    ['Aquarius', 'uranus'],
    ['Pisces', 'neptune'],
  ] as const)('Given %s rising, should select %s', (sign, ruler) => {
    expect(chartRulerFor(sign)).toBe(ruler)
  })
})

describe('[natal-vocab] sunMoonRelationship', () => {
  it('Given the same sign, should be same-sign', () => {
    expect(sunMoonRelationship('Cancer', 'Cancer')).toBe('same-sign')
  })

  it('Given two signs of the same element, should be same-element', () => {
    expect(sunMoonRelationship('Aries', 'Leo')).toBe('same-element')
  })

  it('Given fire and air, should be compatible', () => {
    expect(sunMoonRelationship('Aries', 'Gemini')).toBe('compatible')
  })

  it('Given earth and water, should be compatible', () => {
    expect(sunMoonRelationship('Taurus', 'Cancer')).toBe('compatible')
  })

  it('Given fire and water, should be tension', () => {
    expect(sunMoonRelationship('Aries', 'Cancer')).toBe('tension')
  })
})

describe('[natal-vocab] elementOf', () => {
  it('Given Capricorn, should be earth', () => {
    expect(elementOf('Capricorn')).toBe('earth')
  })
})

describe('[natal-vocab] cuspNeighbour', () => {
  it('Given a low degree, should name the previous sign', () => {
    expect(cuspNeighbour('Cancer', 1)).toBe('Gemini')
  })

  it('Given a high degree, should name the next sign', () => {
    expect(cuspNeighbour('Cancer', 29)).toBe('Leo')
  })

  it('Given Aries at a low degree, should wrap to Pisces', () => {
    expect(cuspNeighbour('Aries', 1)).toBe('Pisces')
  })
})
