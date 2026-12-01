import { describe, expect, it } from 'vitest'
import { createSlugAllocator, slugifyHeading } from './slugify-heading'

describe('[slugifyHeading]', () => {
  it('Given a numbered heading, should keep the number in the slug', () => {
    expect(slugifyHeading('3.4 Current location (for weather)')).toBe(
      '3-4-current-location-for-weather',
    )
  })

  it('Given accents and an em-dash, should fold them away', () => {
    expect(slugifyHeading('Política — direito de arrependimento')).toBe(
      'politica-direito-de-arrependimento',
    )
  })

  it('Given a heading of only punctuation, should produce an empty base slug', () => {
    expect(slugifyHeading('— · —')).toBe('')
  })
})

describe('[createSlugAllocator]', () => {
  it('Given repeated headings, should suffix later occurrences so ids stay unique', () => {
    const allocate = createSlugAllocator()

    expect(allocate('Contact')).toBe('contact')
    expect(allocate('Contact')).toBe('contact-2')
    expect(allocate('Contact')).toBe('contact-3')
  })

  it('Given an unslugifiable heading, should fall back to a stable name', () => {
    const allocate = createSlugAllocator()

    expect(allocate('···')).toBe('section')
    expect(allocate('···')).toBe('section-2')
  })
})
