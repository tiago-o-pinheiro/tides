import { describe, expect, it } from 'vitest'
import { labelKey } from './label-key'

describe('[labelKey]', () => {
  it.each([
    ['hermana', 'hermana'],
    ['a mi hermana', 'hermana'],
    ['mi hermana', 'hermana'],
    ['Mi hermana', 'hermana'],
    ['a Bia', 'bia'],
    ['com a minha irmã', 'irma'],
    ['my sister', 'sister'],
    ['to my sister', 'sister'],
    ['la oficina', 'oficina'],
    ['Marta', 'marta'],
    ['Ana María', 'ana maria'],
    ['pra minha irmã', 'irma'],
    ['pro meu pai', 'pai'],
    ['pelo meu pai', 'pai'],
    ['ao meu pai', 'pai'],
    ['numa casa', 'casa'],
    ['por mi hermana', 'hermana'],
    ['sobre mi hermana', 'hermana'],
    ['hasta mi casa', 'casa'],
    ['about my sister', 'sister'],
    ['from my sister', 'sister'],
    ['Sobre', 'sobre'],
    ['about', 'about'],
  ])('Given %s, should key it as %s', (name, key) => {
    expect(labelKey(name)).toBe(key)
  })

  it.each([
    ['su hermana'], ['tu hermana'], ['la hermana de Marta'], ['sus padres'],
    ['sua irmã'], ['tua irmã'], ['a irmã dele'],
    ['your sister'], ['his sister'], ['her sister'], ['their sister'],
  ])('Given %s, should not share the key of the writer\'s own relative', (name) => {
    expect(['hermana', 'irma', 'sister']).not.toContain(labelKey(name))
  })

  it('Given a preposition before another person\'s possessive, should keep the possessive', () => {
    expect(labelKey('por su hermana')).toBe('su hermana')
    expect(labelKey('pra sua irmã')).toBe('sua irma')
    expect(labelKey('about your sister')).toBe('your sister')
  })

  it('Given another person\'s possessive, should keep it in the key', () => {
    expect(labelKey('su hermana')).toBe('su hermana')
    expect(labelKey('tu hermana')).not.toBe(labelKey('su hermana'))
    expect(labelKey('la hermana de Marta')).toBe('hermana de marta')
    expect(labelKey('sua irmã')).toBe('sua irma')
    expect(labelKey('your sister')).toBe('your sister')
  })

  it('Given first-person plurals, should strip them like singulars', () => {
    expect(labelKey('nuestras amigas')).toBe('amigas')
    expect(labelKey('nossos amigos')).toBe('amigos')
    expect(labelKey('our friends')).toBe('friends')
  })

  it('Given a name made only of leading words, should keep it instead of emptying the key', () => {
    expect(labelKey('mi')).toBe('mi')
    expect(labelKey('a')).toBe('a')
  })

  it.each([
    ['Ao Nang', 'ao nang'],
    ['La Paz', 'la paz'],
    ['El Prat', 'el prat'],
    ['The Hague', 'the hague'],
    ['Los Angeles', 'los angeles'],
    ['Mi Hermana', 'mi hermana'],
  ])('Given the proper name %s, should keep its leading word', (name, key) => {
    expect(labelKey(name)).toBe(key)
    expect(labelKey(name)).not.toBe(labelKey(name.split(' ').slice(1).join(' ')))
  })

  it('Given a capitalised leading word before a lowercase word, should still strip it', () => {
    expect(labelKey('Mi hermana')).toBe(labelKey('mi hermana'))
    expect(labelKey('Su hermana')).toBe('su hermana')
  })

  it('Given only punctuation, should return an empty key', () => {
    expect(labelKey('...')).toBe('')
  })
})
