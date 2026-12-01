import { describe, expect, it, vi } from 'vitest'
import { createTextWidth } from '../tides/lib/ttf-text-width'
import {
  CORMORANT_ITALIC_ADVANCES,
  CORMORANT_ITALIC_UNITS_PER_EM,
  CORMORANT_ITALIC_WIDEST_ADVANCE,
  cormorantItalicLineCount,
} from './cormorant-italic-advances'
import { descriptorWidthDp } from './fit-descriptor-font-size'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))


const FONT_PATH = new URL(
  '../../../assets/fonts/widget/CormorantGaramond-Italic-Light.ttf',
  import.meta.url,
).pathname

const textWidthDp = createTextWidth(FONT_PATH)

describe('[cormorant-italic-advances]', () => {
  it('Given the shipped widget TTF, should reproduce every advance in the table — a font swap or a hand-edited number fails here', () => {
    const drifted = Object.keys(CORMORANT_ITALIC_ADVANCES).filter((character) => {
      const fromFont = textWidthDp(character, CORMORANT_ITALIC_UNITS_PER_EM)
      return Math.abs(fromFont - CORMORANT_ITALIC_ADVANCES[character]!) > 0.0001
    })

    expect(drifted).toEqual([])
  })

  it('Given the table, should declare the true widest advance so an unmapped character can only ever over-estimate', () => {
    expect(CORMORANT_ITALIC_WIDEST_ADVANCE).toBe(
      Math.max(...Object.values(CORMORANT_ITALIC_ADVANCES)),
    )
  })

  it('Given an unmapped character, should measure it at the widest advance rather than at zero — over-estimating shrinks the word, under-estimating overflows it', () => {
    expect(descriptorWidthDp('中', 1000)).toBe(CORMORANT_ITALIC_WIDEST_ADVANCE)
  })
})

describe('[cormorantItalicLineCount]', () => {
  const greedyFromFont = (text: string, fontSize: number, availableDp: number): number => {
    let lines = 1
    let line = ''
    for (const word of text.split(' ')) {
      const candidate = line === '' ? word : `${line} ${word}`
      if (line === '' || textWidthDp(candidate, fontSize) <= availableDp) {
        line = candidate
        continue
      }
      lines += 1
      line = word
    }
    return lines
  }

  it('Given the shipped catalog register, should break exactly where a measure read straight from the TTF breaks', () => {
    const samples = [
      'Marte entra hoy en Capricornio, mismo fuego, otro suelo.',
      'La lluna passa per Lleó, la llum s’estova, sense focus.',
      'The moon crosses Libra, growing light, listening first.',
    ]

    for (const sample of samples) {
      for (const fontSize of [15, 16, 17]) {
        for (const available of [80, 90, 136, 142, 206]) {
          expect(cormorantItalicLineCount(sample, fontSize, available)).toBe(
            greedyFromFont(sample, fontSize, available),
          )
        }
      }
    }
  })

  it('Given a single word wider than the measure, should still report one line rather than loop forever', () => {
    expect(cormorantItalicLineCount('desassossegadamente', 17, 10)).toBe(1)
  })
})
