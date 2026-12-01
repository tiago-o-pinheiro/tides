import { describe, expect, it } from 'vitest'
import { hasGenderedSelfDescription } from './reply-gender'

describe('[reply gender guard]', () => {
  it.each([
    'Te sientes ansiosa por el lunes.',
    'Estás insegura con el correo.',
    'Te notas orgullosa de lo que hiciste.',
    'Te ves tensa.',
    'Estás vacía hoy.',
    'Você está ansiosa com a reunião.',
    'Você fica quieta quando ele chega.',
    'Pareces otra desde el viernes.',
    'Eres buena para eso.',
    'Estás tan nerviosa como ayer.',
    'Estás toda nerviosa.',
    'Estás sola otra vez.',
    'Estás ahora cansada.',
    'Estás un poco ansiosa por la entrevista.',
    'Te sientes feliz y cansada.',
    'Te sientes bien acompañada.',
    'Hoje você está ansiosa com a reunião.',
    'Está ansiosa com a reunião.',
    'Você está feliz e cansada.',
    'Ainda não está pronto para vender.',
    'Te sientes feliz, y cansada.',
    'Estás bien y ansiosa.',
  ])('Given "%s", should flag a gendered self-description', (text) => {
    expect(hasGenderedSelfDescription(text)).toBe(true)
  })

  it.each([
    'Estás lejos de casa.',
    'Sigues pensando en el correo.',
    'Estás toda la semana con eso.',
    'Estás ahora en otro sitio.',
    'Você está perto do fim.',
    'Você continua esperando a resposta.',
    'Has vuelto a escribir.',
    'Te sientes mejor que ayer.',
    'Eres una persona que escribe.',
    'Llegaste temprano.',
    'Has vuelto otra vez al correo.',
    'Você chegou cedo.',
    'Você saiu cedo.',
    'Has terminado otra carta.',
    'Has llegado hasta casa.',
    'Está tudo bem.',
    'Fica registrado.',
    'Estás bien y trabajas ahora.',
    'Te sientes bien y llegó la noche.',
    'Você está bem e continua em casa.',
    'Você está bem e volta para casa.',
    'Te sientes feliz y mañana vuelves al museo.',
  ])('Given "%s", should not flag', (text) => {
    expect(hasGenderedSelfDescription(text)).toBe(false)
  })
})
