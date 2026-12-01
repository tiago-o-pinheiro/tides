import { readFileSync } from 'node:fs'
import { darkColors } from '@tides/styleguide/src/palette'
import { describe, expect, it } from 'vitest'
import { breakpoints, colorTokens, motionTokens } from './theme'

const tokensCss = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')

const declarationsOf = (block: string): Record<string, string> =>
  Object.fromEntries(
    [...block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [
      name ?? '',
      (value ?? '').replace(/\s+/g, ''),
    ]),
  )

const rootBlock = tokensCss.slice(tokensCss.indexOf(':root {'), tokensCss.indexOf('\n}\n') + 2)
const rootDeclarations = declarationsOf(rootBlock)

describe('[theme tokens]', () => {
  it('Given every colour and motion token in theme.ts, should be declared with the same value in tokens.css', () => {
    Object.entries({ ...colorTokens, ...motionTokens }).forEach(([name, value]) => {
      expect(rootDeclarations[name], name).toBe(value.replace(/\s+/g, ''))
    })
  })

  it('Given the shared Tides palette, should take the canvas, cream ink and sage from the styleguide', () => {
    expect(colorTokens['--canvas']).toBe(darkColors.background.base)
    expect(colorTokens['--ink']).toBe(darkColors.text.primary)
    expect(colorTokens['--ink-2']).toBe(darkColors.text.secondary)
    expect(colorTokens['--ink-3']).toBe(darkColors.text.tertiary)
    expect(colorTokens['--sage']).toBe(darkColors.sage.hue)
  })

  it('Given the one sustained accent, should keep every sage wash at or under 0.34 alpha', () => {
    ;[colorTokens['--sage-wash'], colorTokens['--sage-rest']].forEach((wash) => {
      const alpha = Number(/,([\d.]+)\)$/.exec(wash)?.[1])
      expect(alpha).toBeLessThanOrEqual(0.34)
    })
  })

  it('Given the phone breakpoint, should be the one every media query in tokens.css uses', () => {
    const widths = [...tokensCss.matchAll(/@media \(max-width: ([\d.]+)px\)/g)].map((match) =>
      Number(match[1]),
    )
    expect(widths.length).toBeGreaterThan(0)
    widths.forEach((width) => expect(Math.ceil(width)).toBe(breakpoints.desktop))
  })
})
