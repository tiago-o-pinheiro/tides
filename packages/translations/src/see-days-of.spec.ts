import { describe, expect, it } from 'vitest'
import { seeDaysOf } from './see-days-of'

describe('[seeDaysOf]', () => {
  it('Given a Spanish masculine article, should contract de el to del', () => {
    expect(seeDaysOf('es', 'el trabajo')).toBe('Ver los días del trabajo')
  })

  it('Given a Spanish name or capitalised article, should leave the word as written', () => {
    expect(seeDaysOf('es', 'Marta')).toBe('Ver los días de Marta')
    expect(seeDaysOf('es', 'El Prat')).toBe('Ver los días de El Prat')
    expect(seeDaysOf('es', 'la casa')).toBe('Ver los días de la casa')
  })

  it('Given a Portuguese article, should contract de + o/a/os/as', () => {
    expect(seeDaysOf('pt-br', 'o trabalho')).toBe('Ver os dias do trabalho')
    expect(seeDaysOf('pt-br', 'a casa')).toBe('Ver os dias da casa')
    expect(seeDaysOf('pt-br', 'os conflitos')).toBe('Ver os dias dos conflitos')
    expect(seeDaysOf('pt-br', 'as dúvidas')).toBe('Ver os dias das dúvidas')
  })

  it('Given a Portuguese name, should leave it as written', () => {
    expect(seeDaysOf('pt-br', 'Marta')).toBe('Ver os dias de Marta')
  })

  it('Given English, should leave the word untouched', () => {
    expect(seeDaysOf('en', 'the body')).toBe('See days about the body')
  })
})
