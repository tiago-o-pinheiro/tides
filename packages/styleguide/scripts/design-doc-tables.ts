import { darkColors, lightColors } from '../src/palette'
import { FONT_FAMILIES, TYPE_ROLES, typography } from '../src/typography'
import { sizes } from '../src/sizes'
import { layout, spacing } from '../src/spacing'
import { radius } from '../src/radius'
import { elevationBy } from '../src/elevation'
import {
  delay,
  duration,
  easingCurve,
  pressScale,
  recede,
  revealTranslateY,
  stagger,
} from '../src/motion-values'

type Leaf = string | number | boolean
type Tree = { readonly [key: string]: Leaf | ReadonlyArray<Leaf> | Tree }
type Row = ReadonlyArray<string>

const markerPattern = () => /<!-- tokens:([a-z-]+):start -->\n([\s\S]*?)\n?<!-- tokens:\1:end -->/g
const NOT_PRESENT = '—'

const code = (value: Leaf | ReadonlyArray<Leaf>): string =>
  `\`${Array.isArray(value) ? value.join(', ') : String(value)}\``

const table = (headers: Row, rows: ReadonlyArray<Row>): string =>
  [
    `| ${headers.join(' | ')} |`,
    `|${headers.map(() => '---').join('|')}|`,
    ...rows.map((row) => `| ${row.join(' | ')} |`),
  ].join('\n')

const isTree = (value: unknown): value is Tree =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const flatten = (value: Tree | Leaf | ReadonlyArray<Leaf>, path: string): ReadonlyArray<[string, Leaf | ReadonlyArray<Leaf>]> => {
  if (!isTree(value)) return [[path, value]]
  const entries = Object.entries(value)
  if (entries.length === 0) return [[path, 'none']]
  return entries.flatMap(([key, child]) => flatten(child, path === '' ? key : `${path}.${key}`))
}

const at = (root: Tree, path: string): Tree | Leaf | ReadonlyArray<Leaf> | undefined =>
  path.split('.').reduce<Tree | Leaf | ReadonlyArray<Leaf> | undefined>(
    (node, key) => (isTree(node) ? node[key] : undefined),
    root,
  )

const shown = (root: Tree, path: string): string => {
  const node = at(root, path)
  if (node === undefined) return NOT_PRESENT
  return flatten(node, path)
    .map(([, leaf]) => code(leaf))
    .join(' ')
}

const dark = darkColors as unknown as Tree
const light = lightColors as unknown as Tree

const schemeRows = (paths: ReadonlyArray<string>): ReadonlyArray<Row> =>
  paths.flatMap((path) =>
    flatten(at(dark, path) ?? {}, path).map(([leafPath]) => [
      code(leafPath),
      shown(dark, leafPath),
      shown(light, leafPath),
    ]),
  )

const schemeTable = (paths: ReadonlyArray<string>): string =>
  table(['Token', 'Dark', 'Light'], schemeRows(paths))

const valueRows = (root: Tree, prefix: string, paths: ReadonlyArray<string>): ReadonlyArray<Row> =>
  paths.flatMap((path) => {
    const full = `${prefix}.${path}`
    return flatten(at(root, path) ?? {}, full).map(([leafPath, leaf]) => [code(leafPath), code(leaf)])
  })

const FONT_FACES: Readonly<Record<string, { family: string; weight: number; style: 'italic' | 'upright' }>> = {
  [FONT_FAMILIES.primary]: { family: 'Cormorant Garamond', weight: 400, style: 'upright' },
  [FONT_FAMILIES.primaryMedium]: { family: 'Cormorant Garamond', weight: 500, style: 'upright' },
  [FONT_FAMILIES.primaryItalic]: { family: 'Cormorant Garamond', weight: 400, style: 'italic' },
  [FONT_FAMILIES.primaryItalicLight]: { family: 'Cormorant Garamond', weight: 300, style: 'italic' },
  [FONT_FAMILIES.secondary]: { family: 'DM Sans', weight: 400, style: 'upright' },
  [FONT_FAMILIES.secondaryMedium]: { family: 'DM Sans', weight: 500, style: 'upright' },
  [FONT_FAMILIES.secondarySemiBold]: { family: 'DM Sans', weight: 700, style: 'upright' },
}

type TypeToken = {
  readonly fontFamily: string
  readonly fontSize: number
  readonly lineHeight: number
  readonly letterSpacing?: number
  readonly textTransform?: string
}

const faceOf = (name: string, token: TypeToken) => {
  const face = FONT_FACES[token.fontFamily]
  if (face === undefined) throw new Error(`design-doc: no font face recorded for ${token.fontFamily} (${name})`)
  return face
}

const typeTokens = Object.entries(typography as Readonly<Record<string, TypeToken>>)
const isRole = (name: string): boolean => (TYPE_ROLES as ReadonlyArray<string>).includes(name)

const typeRoles = (): string =>
  table(
    ['Role', 'Family', 'Weight', 'Size / line height', 'Style', 'Letter spacing', 'Transform'],
    typeTokens
      .filter(([name]) => isRole(name))
      .map(([name, token]) => {
        const face = faceOf(name, token)
        return [
          code(name),
          face.family,
          String(face.weight),
          code(`${token.fontSize} / ${token.lineHeight}`),
          face.style,
          code(token.letterSpacing ?? 0),
          code(token.textTransform ?? 'none'),
        ]
      }),
  )

const typeExceptions = (): string =>
  table(
    ['Name', 'Family', 'Weight', 'Size / line height', 'Style'],
    typeTokens
      .filter(([name]) => !isRole(name))
      .map(([name, token]) => {
        const face = faceOf(name, token)
        return [code(name), face.family, String(face.weight), code(`${token.fontSize} / ${token.lineHeight}`), face.style]
      }),
  )

const fontScaleCeilings = (): string =>
  table(
    ['Name', 'Multiplier'],
    [
      ...Object.entries(sizes.fontScaleCeiling).map(([key, value]) => [code(`sizes.fontScaleCeiling.${key}`), code(value)]),
      [code('sizes.button.labelFontScaleCeiling'), code(sizes.button.labelFontScaleCeiling)],
      [code('sizes.tabBar.labelFontScaleCeiling'), code(sizes.tabBar.labelFontScaleCeiling)],
    ],
  )

const SURFACE_STEPS: ReadonlyArray<readonly [string, string]> = [
  ['canvas', 'background.base'],
  ['band', 'band.night'],
  ['plate', 'surface.card'],
  ['plate edge', 'surface.edge'],
  ['raised', 'surface.raised'],
  ['well', 'surface.well'],
  ['sheet', 'material.sheetGlass'],
  ['control', 'surface.chip'],
  ['control', 'surface.chipOpen'],
  ['control', 'surface.button'],
  ['control', 'surface.buttonEdge'],
  ['control', 'surface.buttonOnImage'],
  ['control', 'surface.buttonFloating'],
  ['control', 'surface.divider'],
]

const surfaces = (): string =>
  table(
    ['Step', 'Token', 'Dark', 'Light'],
    SURFACE_STEPS.map(([step, token]) => [step, code(token), shown(dark, token), shown(light, token)]),
  )

const MOODS = Object.keys(darkColors.mood)

const mood = (): string =>
  table(
    ['Mood', 'Mark dark', 'Mark light', 'Ink dark', 'Ink light', 'Orb core dark', 'Orb core light'],
    MOODS.map((name) => [
      code(name),
      shown(dark, `mood.${name}`),
      shown(light, `mood.${name}`),
      shown(dark, `journey.moodInk.${name}`),
      shown(light, `journey.moodInk.${name}`),
      shown(dark, `orb.${name}.core`),
      shown(light, `orb.${name}.core`),
    ]),
  )

const spacingTable = (): string =>
  table(
    ['Token', 'Value'],
    [
      ...Object.entries(spacing).map(([key, value]) => [code(`spacing[${key}]`), code(value)]),
      ...flatten(layout.group as unknown as Tree, 'layout.group').map(([path, value]) => [code(path), code(value)]),
      [code('layout.screenGutter'), code(layout.screenGutter)],
    ],
  )

const radiusTable = (): string =>
  table(['Token', 'Value'], Object.entries(radius).map(([key, value]) => [code(`radius['${key}']`), code(value)]))

const elevation = (): string =>
  table(
    ['Level', 'Dark', 'Light'],
    Object.keys(elevationBy.dark).map((level) => {
      const shownFor = (scheme: Tree): string =>
        flatten(scheme, '')
          .filter(([path]) => path.split('.')[0] === level)
          .map(([, leaf]) => code(leaf))
          .join(' ')
      return [code(level), shownFor(elevationBy.dark as unknown as Tree), shownFor(elevationBy.light as unknown as Tree)]
    }),
  )

const SIZE_CONTROL_PATHS = [
  'touchTarget',
  'rowChevron',
  'openMark',
  'labelChip',
  'miniLabel',
  'boxHeader',
  'plateRow',
  'composer.topBar',
  'chrome',
  'skeleton',
]

const sizesControls = (): string =>
  table(['Token path', 'Value'], valueRows(sizes as unknown as Tree, 'sizes', SIZE_CONTROL_PATHS))

const sizesButton = (): string =>
  table(
    ['Key', 'Value'],
    flatten(sizes.button as unknown as Tree, '').map(([path, value]) => [code(path), code(value)]),
  )

const motionDuration = (): string =>
  table(['Token', 'ms'], Object.entries(duration).map(([key, value]) => [code(`duration.${key}`), code(value)]))

const motionEasing = (): string =>
  table(
    ['Token', 'Bezier control points'],
    Object.entries(easingCurve).map(([key, points]) => [code(`easing.${key}`), code(points)]),
  )

const motionPress = (): string =>
  table(
    ['Token', 'Value'],
    [
      ...flatten(pressScale, 'pressScale'),
      ...flatten(revealTranslateY, 'revealTranslateY'),
      ...flatten(recede as unknown as Tree, 'recede'),
      ...flatten(stagger, 'stagger'),
      ...flatten(delay as unknown as Tree, 'delay'),
    ].map(([path, value]) => [code(path), code(value)]),
  )

const TABLES: Readonly<Record<string, () => string>> = {
  'type-roles': typeRoles,
  'type-exceptions': typeExceptions,
  'font-scale-ceilings': fontScaleCeilings,
  canvas: () => schemeTable(['background', 'atmosphere']),
  text: () => schemeTable(['text']),
  surfaces,
  ink: () => schemeTable(['ink', 'destructive.inkMuted']),
  sage: () => schemeTable(['sage']),
  mood,
  spacing: spacingTable,
  radius: radiusTable,
  elevation,
  'sizes-controls': sizesControls,
  'sizes-button': sizesButton,
  'motion-duration': motionDuration,
  'motion-easing': motionEasing,
  'motion-press': motionPress,
}

export const DESIGN_DOC_MARKERS = Object.keys(TABLES)

export const fillDesignDoc = (doc: string): string => {
  const present = new Set<string>()
  const filled = doc.replace(markerPattern(), (_whole, name: string) => {
    const render = TABLES[name]
    if (render === undefined) throw new Error(`design-doc: marker "${name}" has no table`)
    present.add(name)
    return `<!-- tokens:${name}:start -->\n${render()}\n<!-- tokens:${name}:end -->`
  })
  const missing = DESIGN_DOC_MARKERS.filter((name) => !present.has(name))
  if (missing.length > 0) throw new Error(`design-doc: no marker pair in DESIGN.md for ${missing.join(', ')}`)
  return filled
}

export const readMarkerBlocks = (doc: string): Readonly<Record<string, string>> =>
  Object.fromEntries([...doc.matchAll(markerPattern())].map((match) => [match[1] ?? '', match[2] ?? '']))
