import type { WeeklySkySnapshot } from '@tides/insights'
import { describe, expect, it } from 'vitest'
import { buildWeeklySkyPrompt } from './build-weekly-sky-prompt'
import { SKY_MOTIF_TABLE } from './sky-motif-table'

const FULL_WEEK: WeeklySkySnapshot = {
  weekKey: '2026-11-02',
  sunSign: 'Scorpio',
  sunElement: 'water',
  sunIngress: { planet: 'sun', sign: 'Scorpio', at: '2026-10-23T14:00:00.000Z' },
  lunation: { event: 'full-moon', sign: 'Taurus', isEclipse: false },
  aspect: { a: 'venus', b: 'mars', type: 'square', family: 'tension' },
  station: { planet: 'mercury', kind: 'retrograde' },
}

const QUIET_WEEK: WeeklySkySnapshot = {
  weekKey: '2026-11-09',
  sunSign: 'Scorpio',
  sunElement: 'water',
  sunIngress: null,
  lunation: null,
  aspect: null,
  station: null,
}

const ALL_SIGNS: WeeklySkySnapshot['sunSign'][] = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
]

const MAX_PROMPT_LENGTH = 1800

const longestPrompt = (): number => {
  const signs = ALL_SIGNS
  const lengths = signs.flatMap((sunSign) =>
    signs.flatMap((lunationSign) =>
      (['new-moon', 'full-moon'] as const).flatMap((event) =>
        [true, false].flatMap((isEclipse) =>
          (['conjunction', 'sextile', 'square', 'trine', 'opposition'] as const).flatMap((type) =>
            (['retrograde', 'direct'] as const).map(
              (kind) =>
                buildWeeklySkyPrompt(
                  {
                    ...FULL_WEEK,
                    sunSign,
                    lunation: { event, sign: lunationSign, isEclipse },
                    aspect: { a: 'venus', b: 'mars', type, family: 'tension' },
                    station: { planet: 'mercury', kind },
                  },
                  SKY_MOTIF_TABLE,
                ).length,
            ),
          ),
        ),
      ),
    ),
  )
  return Math.max(...lengths)
}

describe('[buildWeeklySkyPrompt]', () => {
  it('Given a full week, should match the golden prompt', () => {
    expect(buildWeeklySkyPrompt(FULL_WEEK, SKY_MOTIF_TABLE)).toMatchSnapshot()
  })

  it('Given a quiet week, should match the golden prompt', () => {
    expect(buildWeeklySkyPrompt(QUIET_WEEK, SKY_MOTIF_TABLE)).toMatchSnapshot()
  })

  it('Given the same snapshot twice, should return the same text', () => {
    expect(buildWeeklySkyPrompt(FULL_WEEK, SKY_MOTIF_TABLE)).toBe(
      buildWeeklySkyPrompt({ ...FULL_WEEK }, SKY_MOTIF_TABLE),
    )
  })

  it('Given null lunation, aspect and station, should omit their clauses and keep the fixed rules', () => {
    const prompt = buildWeeklySkyPrompt(QUIET_WEEK, SKY_MOTIF_TABLE)

    expect(prompt).not.toContain('Sky:')
    expect(prompt).not.toContain('Lines:')
    expect(prompt).not.toContain('Motion:')
    expect(prompt).toContain('Light:')
    expect(prompt).toContain('HARD RULES')
    expect(prompt).toContain('Main subject in the central horizontal band')
  })

  it('Given a full week, should place the clauses in the fixed order', () => {
    const prompt = buildWeeklySkyPrompt(FULL_WEEK, SKY_MOTIF_TABLE)
    const positions = ['Light:', 'Sky:', 'Lines:', 'Motion:', 'Brass line-work', 'The lower quarter', 'HARD RULES'].map(
      (marker) => prompt.indexOf(marker),
    )

    expect(positions.every((position) => position >= 0)).toBe(true)
    expect([...positions].sort((a, b) => a - b)).toEqual(positions)
  })

  it('Given a snapshot with a week key and ingress date, should leak no date or digits from the snapshot', () => {
    const prompt = buildWeeklySkyPrompt(FULL_WEEK, SKY_MOTIF_TABLE)

    expect(prompt).not.toContain('2026')
    expect(prompt).not.toContain('11-02')
    expect(prompt).not.toContain('T14:00')
    expect(prompt).not.toMatch(/venus|mars|mercury|scorpio|taurus/i)
  })

  it('Given every sign, lunation, aspect and station combination, should stay under the length ceiling', () => {
    expect(longestPrompt()).toBeLessThan(MAX_PROMPT_LENGTH)
  })
})
