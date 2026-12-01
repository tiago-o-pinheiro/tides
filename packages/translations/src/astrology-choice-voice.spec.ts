import { describe, expect, it } from 'vitest'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'

describe('[translations] clear consent and felt language', () => {
  it('names the Spanish planet-in-sign passage in plain words', () => {
    const eyebrow = es['notice.sky.eyebrow.passage']
    expect(eyebrow).toMatch(/SIGNO/)
    expect(eyebrow).not.toMatch(/TRÁNSITO/)
  })

  it('uses unease rather than high energy for the restless mood slot', () => {
    expect(ptBr['today.mood.3']).toBe('inquieto')
    expect(ptBr['today.mood.3']).not.toBe('a mil')
  })
})
