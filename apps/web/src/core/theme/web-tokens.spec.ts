import { describe, expect, it } from 'vitest'
import { colors, lightColors } from './tokens'
import type { ReactElement } from 'react'
import { TokenStyle } from './token-style'
import { createWebColorTokens, webInk, webSpacing } from './web-tokens'

describe('[webInk]', () => {
  it('Given the cream primary ink, should derive reading ink at 0.86 rather than a literal hex', () => {
    expect(webInk.reading).toBe('rgba(236,232,223,0.86)')
    expect(webInk.bullet).toBe('rgba(236,232,223,0.42)')
    expect(webInk.rule).toBe('rgba(236,232,223,0.34)')
    expect(webInk.hairlineWordmark).toBe('rgba(236,232,223,0.32)')
  })
})

describe('[webSpacing]', () => {
  it('Given the styleguide scale, should extend it upward on the same 4pt rhythm', () => {
    expect(webSpacing[16]).toBe(80)
    expect(webSpacing[18]).toBe(96)
    expect(webSpacing[20]).toBe(128)
    expect(Object.values(webSpacing).every((value) => value % 4 === 0)).toBe(true)
  })
})

describe('[createWebColorTokens]', () => {
  it('Given the dark palette, should derive the sticky band, the evening glow and no shadow', () => {
    const dark = createWebColorTokens(colors)
    expect(dark.webBand.sticky).toBe('rgba(15,21,25,0.78)')
    expect(dark.webBand.stickySolid).toBe('rgba(15,21,25,0.94)')
    expect(dark.webGlow.evening).toBe(colors.atmosphere.evening.a)
    expect(dark.webGlow.eveningClear).toBe('rgba(42,31,21,0)')
    expect(dark.webShadow.card).toBe('none')
    expect(dark.webShadow.raised).toBe('none')
  })

  it('Given the light palette, should lift the band and take shadows from the light elevation', () => {
    const light = createWebColorTokens(lightColors)
    expect(light.webBand.sticky).toBe('rgba(242,241,239,0.82)')
    expect(light.webInk.reading).toBe('rgba(51,44,36,0.86)')
    expect(light.webShadow.card).not.toBe('none')
  })
})

const rootVariables = (TokenStyle() as ReactElement<{ children: string }>).props.children

describe('[TokenStyle]', () => {
  it('Given both palettes, should keep Dark at :root and scope Light to the preview attribute', () => {
    expect(rootVariables).toContain(':root {\n  --canvas: #0f1519;')
    expect(rootVariables).toContain(":root[data-tides-theme='light'] {\n  --canvas: #F2F1EF;")
    expect(rootVariables).toContain('color-scheme: dark;')
    expect(rootVariables).toContain('color-scheme: light;')
  })

  it('Given the type scale, should size fixed roles in rem from the styleguide tokens', () => {
    expect(rootVariables).toContain('--fs-row-title: 1.25rem;')
    expect(rootVariables).toContain('--fs-eyebrow: 0.8125rem;')
    expect(rootVariables).not.toContain('--track-eyebrow')
    expect(rootVariables).toContain('--fs-button: 0.9375rem;')
  })

  it('Given the orb demo, should emit the nine second breath and the word type from the shared geometry', () => {
    expect(rootVariables).toContain('--breath-cycle: 9000ms;')
    expect(rootVariables).toContain('--breath-glow-min: 0.55;')
    expect(rootVariables).toContain('--breath-glow-max: 0.85;')
    expect(rootVariables).toContain('--breath-glow-static: 0.7;')
    expect(rootVariables).toContain('--breath-disc-scale: 1.02;')
    expect(rootVariables).toContain('--ease-breath: cubic-bezier(0.37, 0, 0.63, 1);')
    expect(rootVariables).toContain('--fs-dial-word: 2.5rem;')
    expect(rootVariables).toContain('--lh-dial-word: 1.2;')
    expect(rootVariables).toContain('--serif-italic: var(--font-cormorant-italic')
  })

  it('Given the ink roles and motion tokens, should emit them from the styleguide', () => {
    expect(rootVariables).toContain('--ink-wash: rgba(236,232,223,0.06);')
    expect(rootVariables).toContain('--ink-hairline: rgba(236,232,223,0.12);')
    expect(rootVariables).toContain('--ink-rule: rgba(236,232,223,0.22);')
    expect(rootVariables).toContain('--ink-faint: rgba(236,232,223,0.34);')
    expect(rootVariables).toContain('--rise: 6px;')
    expect(rootVariables).toContain('--press-scale: 0.97;')
  })

  it('Given a retired token, should not emit it', () => {
    for (const retired of ['--orb-', '--mood-core', '--star-', '--bead-']) {
      expect(rootVariables).not.toContain(retired)
    }
  })
})
