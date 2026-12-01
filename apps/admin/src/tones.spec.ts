import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { colorTokens } from './theme'
import { TONES, toneClass, toneColor } from './tones'

const tonesCss = readFileSync(new URL('./tones.css', import.meta.url), 'utf8')

describe('[tones]', () => {
  it('Given every tone, should have a class in tones.css and a colour from the tokens', () => {
    TONES.forEach((tone) => {
      expect(tonesCss, tone).toContain(`.${toneClass(tone)} {`)
      expect(Object.values(colorTokens), tone).toContain(toneColor(tone))
    })
  })
})
