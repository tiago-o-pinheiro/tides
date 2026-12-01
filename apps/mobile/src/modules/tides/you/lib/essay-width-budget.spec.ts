import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { ESSAY_LOCALES } from '@tides/models'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { splitParagraphs } from '../../lib/paragraphs'
import { createGreedyLineCount, createTextWidth } from '../../lib/ttf-text-width'
import {
  essayCardMeasureDp,
  essaySheetTitleMeasureDp,
  findEssayWidthViolations,
  type EssayLineCounters,
} from './essay-width-budget'

const require_ = createRequire(import.meta.url)
const fontFile = (name: string): string =>
  require_.resolve(`@expo-google-fonts/cormorant-garamond/${name}.ttf`)

const counters: EssayLineCounters = {
  regular: createGreedyLineCount(createTextWidth(fontFile('CormorantGaramond_400Regular'))),
  italic: createGreedyLineCount(createTextWidth(fontFile('CormorantGaramond_400Regular_Italic'))),
  italicVoice: createGreedyLineCount(
    createTextWidth(fontFile('CormorantGaramond_400Regular_Italic')),
  ),
}

const CONTENT_DIR = new URL('../../../../../../server/content/essays', import.meta.url).pathname

type ServedEssay = { id: string; locale: string; title: string; opener: string }

const readServedEssays = (): ServedEssay[] => {
  if (!existsSync(CONTENT_DIR)) return []
  const ids = readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
  return ids.flatMap((id) =>
    ESSAY_LOCALES.flatMap((locale) => {
      const file = join(CONTENT_DIR, id, `${locale}.md`)
      if (!existsSync(file)) return []
      const [, header = '', ...bodyParts] = readFileSync(file, 'utf-8').split(/^---\s*$/m)
      const title = /^title:\s*(.+)$/m.exec(header)?.[1]?.trim() ?? ''
      const opener = splitParagraphs(bodyParts.join('---'))[0] ?? ''
      return [{ id, locale, title, opener }]
    }),
  )
}

describe('[essay width budget]', () => {
  it('Given the content directory the server serves from, should find it where this spec reads', () => {
    expect(existsSync(CONTENT_DIR)).toBe(true)
  })

  it('Given every served essay, should fit its title and opening line at the 320dp, 1.3 and 1.6 ceilings', () => {
    const failures = readServedEssays().flatMap(({ id, locale, ...text }) =>
      findEssayWidthViolations(text, counters).map((violation) => `${id}/${locale}: ${violation}`),
    )

    expect(failures).toEqual([])
  })

  it('Given a title and an opening line inside the budgets, should report nothing', () => {
    expect(
      findEssayWidthViolations(
        {
          title: 'What is here, now',
          opener: 'Some evenings arrive before there is room for them.',
        },
        counters,
      ),
    ).toEqual([])
  })

  it('Given a fixture opener far over its budget, should be caught', () => {
    const opener =
      'Some evenings arrive well before there is any room for them, and the whole day keeps moving on regardless of it.'

    expect(findEssayWidthViolations({ title: 'Short', opener }, counters)).toEqual([
      expect.stringContaining('opening line'),
    ])
  })

  it('Given a fixture title of wide short words, should be caught on the card and in the sheet', () => {
    const title = 'MMMMM MMMMM MMMMM MMMMM MMMMM'

    expect(findEssayWidthViolations({ title, opener: 'Short.' }, counters)).toEqual([
      expect.stringContaining('on the card'),
      expect.stringContaining('in the sheet'),
    ])
  })

  it('Given the 320dp floor, should measure the card and sheet title from the drawn paddings', () => {
    expect(essayCardMeasureDp(320)).toBe(198)
    expect(essaySheetTitleMeasureDp(320)).toBe(272)
    expect(essaySheetTitleMeasureDp(430)).toBe(320)
  })
})
