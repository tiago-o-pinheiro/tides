import { describe, expect, it } from 'vitest'
import { buildWidgetA11yLabel } from './build-widget-a11y-label'
import type { WidgetContent } from '../resolve-widget-content'

const content = (overrides: Partial<WidgetContent> = {}): WidgetContent => ({
  moon: { known: true, illumination: 0.23, waxing: true },
  text: {
    phaseName: 'Waxing crescent',
    whisper: 'A thin moon in Pisces, softer ground.',
  },
  glowMoodIdx: null,
  southern: false,
  ...overrides,
})

describe('[buildWidgetA11yLabel]', () => {
  it('Given a phase, an illuminated fraction and a whisper, should announce all three — the two facts the glyph carries only as shape', () => {
    expect(buildWidgetA11yLabel(content(), 'en')).toBe(
      'Waxing crescent, 23% illuminated. A thin moon in Pisces, softer ground.',
    )
  })

  it('Given each shipped locale, should announce in that language rather than fall through to English', () => {
    const spoken = {
      es: 'Luna creciente, 23% iluminada. Una luna fina.',
      'pt-br': 'Lua crescente, 23% iluminada. Uma lua fina.',
    } as const

    for (const locale of ['es', 'pt-br'] as const) {
      const phaseName = locale === 'es' ? 'Luna creciente' : 'Lua crescente'
      const whisper = locale === 'es' ? 'Una luna fina.' : 'Uma lua fina.'
      expect(buildWidgetA11yLabel(content({ text: { phaseName, whisper } }), locale)).toBe(
        spoken[locale],
      )
    }
  })

  it('Given a fully lit moon, should round the fraction to a whole percent rather than read out a decimal', () => {
    expect(
      buildWidgetA11yLabel(content({ moon: { known: true, illumination: 0.996, waxing: false } }), 'en'),
    ).toBe('Waxing crescent, 100% illuminated. A thin moon in Pisces, softer ground.')
  })

  it('Given the moon is unknown, should announce the phase and whisper without inventing a percentage', () => {
    expect(buildWidgetA11yLabel(content({ moon: { known: false } }), 'en')).toBe(
      'Waxing crescent. A thin moon in Pisces, softer ground.',
    )
  })

  it('Given no phase name in the payload, should announce the whisper alone rather than a broken sentence', () => {
    expect(
      buildWidgetA11yLabel(
        content({ text: { phaseName: null, whisper: 'A thin moon.' } }),
        'en',
      ),
    ).toBe('A thin moon.')
  })

  it('Given no text at all (the promoted-moon state), should announce only the tap hint', () => {
    expect(buildWidgetA11yLabel(content({ text: null, moon: { known: false } }), 'en')).toBe(
      'Opens Tides.',
    )
  })

  it('Given the mood glow is lit, should not mention it anywhere — a private trace is not information', () => {
    expect(buildWidgetA11yLabel(content({ glowMoodIdx: 4 }), 'en')).not.toMatch(
      /mood|glow|held|checked in/i,
    )
  })

  it('Given the moon sign is no longer drawn anywhere, should not announce it either', () => {
    const label = buildWidgetA11yLabel(
      content({ text: { phaseName: 'Waxing crescent', whisper: 'A thin moon.' } }),
      'en',
    )

    expect(label).toBe('Waxing crescent, 23% illuminated. A thin moon.')
    expect(label).not.toContain('moon in')
  })
})
