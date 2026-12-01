import { describe, it, expect } from 'vitest'
import { isBareVerbTitle } from './_insight-title-tripwire'

describe('[isBareVerbTitle]', () => {
  it('Given a title ending in the Spanish bare verb, should return true', () => {
    expect(isBareVerbTitle('El Sol está en')).toBe(true)
  })

  it('Given a title ending in the Spanish bare verb with trailing space, should return true', () => {
    expect(isBareVerbTitle('Mercurio está en ')).toBe(true)
  })

  it('Given a title ending in the English bare verb, should return true', () => {
    expect(isBareVerbTitle('The Moon is in')).toBe(true)
  })


  it('Given a title ending in the Portuguese (BR) bare verb, should return true', () => {
    expect(isBareVerbTitle('O Sol está em')).toBe(true)
  })

  it('Given a healthy Spanish title with the sign resolved, should return false', () => {
    expect(isBareVerbTitle('El Sol está en Cáncer')).toBe(false)
  })

  it('Given a healthy retrograde-station title (no locative), should return false', () => {
    expect(isBareVerbTitle('Mercurio está retrógrado')).toBe(false)
  })

  it('Given a healthy cusp title, should return false', () => {
    expect(isBareVerbTitle('El Sol está pasando de Cáncer a Leo')).toBe(false)
  })
})
