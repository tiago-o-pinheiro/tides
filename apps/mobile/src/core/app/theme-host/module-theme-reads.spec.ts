import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const MOBILE_SRC = join(__dirname, '..', '..', '..')
const UI_SRC = join(MOBILE_SRC, '..', '..', '..', 'packages', 'ui', 'src')

const SCHEME_BOUND_TOKENS = ['colors', 'blur', 'natalWheel', 'isLightTheme']
const FIXED_PALETTES = ['darkColors', 'lightColors']

const DARK_BY_DESIGN = [
  'modules/widget/',
  'common/lib/mood-orb-keys.ts',
  'modules/onboarding/components/entry-portrait/signin-ink.ts',
  'modules/tides/components/horoscope-share-card/horoscope-share-canvas.tsx',
  'modules/tides/components/horoscope-share-card/styles.ts',
  'modules/tides/components/horoscope-share-card/deep-field/deep-field.tsx',
]

const STYLEGUIDE = `['"]@tides\\/styleguide(?:\\/src\\/[a-z-]+)?['"]`
const NAMED_BINDING = new RegExp(`(?:import|export)\\s+(type\\s+)?\\{([^}]*)\\}\\s*from\\s*${STYLEGUIDE}`, 'g')
const NAMESPACE_BINDING = new RegExp(`import\\s+(type\\s+)?\\*\\s*as\\s+(\\w+)\\s*from\\s*${STYLEGUIDE}`, 'g')
const STAR_REEXPORT = new RegExp(`export\\s+(type\\s+)?\\*(?:\\s*as\\s+\\w+)?\\s*from\\s*${STYLEGUIDE}`, 'g')
const FIXED_SCHEME_ARGUMENT = /^\s*\(\s*['"](dark|light)['"]\s*\)/

type Binding = { imported: string; local: string }

const escapeForRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const namedBindings = (source: string): Binding[] =>
  [...source.matchAll(NAMED_BINDING)]
    .filter((match) => !match[1])
    .flatMap((match) => (match[2] ?? '').split(','))
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && !part.startsWith('type '))
    .map((part) => {
      const [imported = part, local = imported] = part.split(/\s+as\s+/)
      return { imported, local }
    })

const namespaceMemberBindings = (source: string): Binding[] =>
  [...source.matchAll(NAMESPACE_BINDING)]
    .filter((match) => !match[1])
    .flatMap((match) => {
      const namespace = match[2] ?? ''
      const members = source.matchAll(new RegExp(`\\b${escapeForRegExp(namespace)}\\s*\\.\\s*(\\w+)`, 'g'))
      return [...members].map((member) => ({
        imported: member[1] ?? '',
        local: `${namespace}.${member[1] ?? ''}`,
      }))
    })

const usesMember = (source: string, local: string, members: ReadonlyArray<string>) => {
  const memberPattern = members.join('|')
  return new RegExp(
    `(?<![\\w.])${escapeForRegExp(local).replace(/\\\./g, '\\s*\\.\\s*')}\\s*(?:\\.\\s*(?:${memberPattern})\\b|\\[\\s*['"](?:${memberPattern})['"]\\s*\\])`,
  ).test(source)
}

const closingParenAfter = (source: string, openIndex: number): number => {
  let depth = 0
  for (let index = openIndex; index < source.length; index += 1) {
    if (source[index] === '(') depth += 1
    if (source[index] === ')') depth -= 1
    if (depth === 0) return index
  }
  return -1
}

const fixedSchemeCalls = (source: string): string[] => {
  const inlineCalls = [...source.matchAll(/\bbyScheme\s*\(/g)].flatMap((match) => {
    const open = (match.index ?? 0) + match[0].length - 1
    const close = closingParenAfter(source, open)
    const scheme = close < 0 ? null : source.slice(close + 1).match(FIXED_SCHEME_ARGUMENT)
    return scheme ? [`byScheme(…)('${scheme[1]}')`] : []
  })
  const namedCalls = [...source.matchAll(/\b(?:const|let|var)\s+(\w+)\s*=\s*byScheme\s*\(/g)].flatMap((match) => {
    const name = match[1] ?? ''
    const call = source.match(new RegExp(`(?<![\\w.])${name}\\s*\\(\\s*['"](dark|light)['"]\\s*\\)`))
    return call ? [`${name}('${call[1]}')`] : []
  })
  return [...inlineCalls, ...namedCalls]
}

const themeReadOffenders = (source: string, allowDarkPalette: boolean): string[] => {
  const bindings = [...namedBindings(source), ...namespaceMemberBindings(source)]
  const schemeBound = bindings.filter(({ imported }) => SCHEME_BOUND_TOKENS.includes(imported)).map(({ local }) => local)
  const motionBlur = bindings
    .filter(({ imported, local }) => imported === 'motion' && usesMember(source, local, ['blur']))
    .map(({ local }) => `${local}.blur`)
  const starReexports = [...source.matchAll(STAR_REEXPORT)].filter((match) => !match[1]).map(() => 'export *')
  if (allowDarkPalette) return [...schemeBound, ...motionBlur, ...starReexports]
  const fixedPalettes = bindings.filter(({ imported }) => FIXED_PALETTES.includes(imported)).map(({ local }) => local)
  const fixedPaletteReads = bindings
    .filter(({ imported, local }) => imported === 'palettes' && usesMember(source, local, ['dark', 'light']))
    .map(({ local }) => `${local}.<scheme>`)
  return [...schemeBound, ...motionBlur, ...starReexports, ...fixedPalettes, ...fixedPaletteReads, ...fixedSchemeCalls(source)]
}

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.(ts|tsx)$/.test(name) && !/\.spec\./.test(name) ? [path] : []
  })

const treeOffenders = (root: string, allowDarkPalette: (path: string) => boolean) =>
  sourceFiles(root).flatMap((file) => {
    const path = relative(root, file)
    return themeReadOffenders(readFileSync(file, 'utf8'), allowDarkPalette(path)).map((name) => `${path}: ${name}`)
  })

describe('[theme reads] matcher', () => {
  it.each([
    ['a named import', "import { colors } from '@tides/styleguide'", 'colors'],
    ['an aliased import', "import { colors as palette } from '@tides/styleguide'", 'palette'],
    ['a deep import', "import { blur } from '@tides/styleguide/src/motion'", 'blur'],
    ['a double-quoted import', 'import { colors } from "@tides/styleguide"', 'colors'],
    ['a multi-line import', "import {\n  spacing,\n  colors,\n} from '@tides/styleguide'", 'colors'],
    ['a namespace import', "import * as sg from '@tides/styleguide'\nconst ink = sg.colors.text.primary", 'sg.colors'],
    ['a namespace import of motion.blur', "import * as sg from '@tides/styleguide'\nconst b = sg.motion.blur.modal", 'sg.motion.blur'],
    ['a fixed palette', "import { darkColors } from '@tides/styleguide'", 'darkColors'],
    ['palettes.dark', "import { palettes } from '@tides/styleguide'\nconst ink = palettes.dark.text.primary", 'palettes.<scheme>'],
    ['palettes.light', "import { palettes } from '@tides/styleguide'\nconst ink = palettes.light.text.primary", 'palettes.<scheme>'],
    ["palettes['dark']", "import { palettes } from '@tides/styleguide'\nconst ink = palettes['dark'].text", 'palettes.<scheme>'],
    ['motion.blur', "import { motion } from '@tides/styleguide'\nconst b = motion.blur.modal.ios", 'motion.blur'],
    ['an aliased motion.blur', "import { motion as m } from '@tides/styleguide'\nconst b = m.blur.modal.ios", 'm.blur'],
    ['a named re-export', "export { colors } from '@tides/styleguide'", 'colors'],
    ['a star re-export', "export * from '@tides/styleguide'", 'export *'],
    ['an inline byScheme with a fixed scheme', "const s = byScheme((c) => ({ ink: c.text.primary }))('dark')", "byScheme(…)('dark')"],
    ['a named byScheme called with a fixed scheme', "const stylesFor = byScheme((c) => c)\nconst styles = stylesFor('light')", "stylesFor('light')"],
  ])('Given %s, should flag it', (_, source, expected) => {
    expect(themeReadOffenders(source, false)).toContain(expected)
  })

  it.each([
    ['a type-only import', "import type { colors } from '@tides/styleguide'"],
    ['an inline type specifier', "import { type ColorPalette, spacing } from '@tides/styleguide'"],
    ['palettes read by scheme', "import { palettes } from '@tides/styleguide'\nconst ink = palettes[scheme].text"],
    ['motion outside blur', "import { motion } from '@tides/styleguide'\nconst t = motion.tap.duration"],
    ['blurBy read by scheme', "import { blurBy } from '@tides/styleguide'\nconst b = blurBy[scheme].settings"],
    ['a byScheme called with the live scheme', "const stylesFor = byScheme((c) => c)\nconst styles = stylesFor(scheme)"],
    ['a type-only namespace import', "import type * as sg from '@tides/styleguide'\ntype C = sg.ColorPalette"],
  ])('Given %s, should let it pass', (_, source) => {
    expect(themeReadOffenders(source, false)).toEqual([])
  })

  it('Given a Dark-by-design file, should still flag scheme-bound tokens but allow the fixed Dark palette', () => {
    const source = "import { darkColors, palettes, colors } from '@tides/styleguide'\nconst a = palettes.dark\nconst s = stylesFor('dark')"
    expect(themeReadOffenders(source, true)).toEqual(['colors'])
  })
})

describe('[theme reads]', () => {
  it('Given the live theme, should leave no mobile file reading a module-level palette token', () => {
    const isDarkByDesign = (path: string) => DARK_BY_DESIGN.some((allowed) => path.startsWith(allowed))
    expect(treeOffenders(MOBILE_SRC, isDarkByDesign)).toEqual([])
  })

  it('Given the live theme, should leave no ui primitive reading a module-level palette token', () => {
    expect(treeOffenders(UI_SRC, () => false)).toEqual([])
  })
})
