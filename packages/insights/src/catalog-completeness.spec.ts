import { describe, expect, it } from 'vitest'
import { aspectArchetypes } from './catalog/aspect-archetypes'
import { aspectHouseOverlay } from './catalog/aspect-house-overlay'
import { houseArchetypes } from './catalog/house-archetypes'
import { innerPlanetHouseArchetypes } from './catalog/inner-planet-house-archetypes'
import { moonMoodHouseArchetypes } from './catalog/moon-mood-house-archetypes'
import { getAllInsightTemplates } from './get-template'
import type { Lang } from './types'

const LANGS: Lang[] = ['en', 'es',  'pt-br']

type LeafCell = {
  path: string
  lang: Lang
}

const isLangCopyLeaf = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  'en' in value

const collectLeafCells = (node: unknown, path: string, sink: LeafCell[]): void => {
  if (typeof node !== 'object' || node === null) return

  if (isLangCopyLeaf(node)) {
    for (const lang of LANGS) {
      sink.push({ path: `${path} :: ${lang}`, lang })
    }
    return
  }

  if (Array.isArray(node)) {
    node.forEach((child, index) => collectLeafCells(child, `${path}[${index}]`, sink))
    return
  }

  for (const [key, child] of Object.entries(node as Record<string, unknown>)) {
    collectLeafCells(child, path === '' ? key : `${path}.${key}`, sink)
  }
}

const valueAt = (root: unknown, path: string): unknown => {
  // Path is the leaf path minus the trailing ` :: <lang>` suffix, then we read
  // `[lang]` separately. Walk dotted + bracketed segments back to the leaf.
  const segments = path
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter((segment) => segment.length > 0)
  let current: unknown = root
  for (const segment of segments) {
    if (typeof current !== 'object' || current === null) return undefined
    current = (current as Record<string, unknown>)[segment]
  }
  return current
}

type CatalogRoot = {
  rootPath: string
  root: unknown
}

const templateRoots: CatalogRoot[] = getAllInsightTemplates().flatMap((template) => {
  const roots: CatalogRoot[] = [{ rootPath: `template:${template.id}/copy`, root: template.copy }]
  if (template.type === 'current-moon-mood') {
    roots.push({ rootPath: `template:${template.id}/composerOpener`, root: template.composerOpener })
  }
  return roots
})

const standaloneRoots: CatalogRoot[] = [
  { rootPath: 'catalog:moon-mood-house-archetypes', root: moonMoodHouseArchetypes },
  { rootPath: 'catalog:house-archetypes', root: houseArchetypes },
  { rootPath: 'catalog:inner-planet-house-archetypes', root: innerPlanetHouseArchetypes },
  { rootPath: 'catalog:aspect-house-overlay', root: aspectHouseOverlay },
  { rootPath: 'catalog:aspect-archetypes', root: aspectArchetypes },
]

const completenessCells = [...templateRoots, ...standaloneRoots].flatMap(({ rootPath, root }) => {
  const sink: LeafCell[] = []
  collectLeafCells(root, '', sink)
  return sink.map((cell) => ({
    rootPath,
    root,
    leafPath: cell.path.replace(/ :: [a-z-]+$/, ''),
    coordinate: `${rootPath} :: ${cell.path}`,
    lang: cell.lang,
  }))
})

describe('[catalog-completeness] every LangCopy leaf and composer field ships all three locales', () => {
  it.each(completenessCells)('Given $coordinate, should be a non-empty string', ({ root, leafPath, lang }) => {
    const leaf = valueAt(root, leafPath)
    const value = (leaf as Record<string, unknown> | undefined)?.[lang]
    expect(typeof value).toBe('string')
    expect(((value as string | undefined) ?? '').length).toBeGreaterThan(0)
  })
})
