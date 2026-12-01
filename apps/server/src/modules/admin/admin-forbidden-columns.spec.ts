import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const ADMIN_MODULE = __dirname

const FORBIDDEN_COLUMNS = [
  'reflection',
  'text',
  'keywords',
  'themes',
  'openThread',
  'params',
  'basedOn',
  'answers',
  'safetyFlag',
  'birthDate',
  'birthTime',
  'birthPlace',
  'birthPlaceLat',
  'birthPlaceLng',
  'natalChart',
  'locationLabel',
  'locationLat',
  'locationLng',
  'placeLabel',
  'placeLat',
  'placeLng',
  'contextJson',
  'title',
  'body',
] as const

const NAMES_THAT_ARE_ALSO_REQUEST_FIELDS = new Set(['title', 'body'])

const FORBIDDEN_TABLES = ['UserLocationCell', 'userLocationCell'] as const

const WRITTEN_REFLECTION_TEST = `m."reflection" ~ '[^[:space:]]'`

const LEGACY_READS: Readonly<Record<string, readonly string[]>> = {
  'repositories/admin-exploration.repository.ts': [
    'birthDate',
    'birthPlace',
    'birthPlaceLat',
    'birthPlaceLng',
    'birthTime',
    'natalChart',
  ],
  'repositories/admin-product.repository.ts': [
    'birthDate',
    'birthPlace',
    'birthPlaceLat',
    'birthPlaceLng',
    'birthTime',
  ],
  'repositories/admin-stats.repository.ts': ['birthTime', 'natalChart'],
  'repositories/admin-users.repository.ts': ['natalChart'],
}

const sourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [path] : []
  })

const readsOf = (source: string): string[] => {
  const scanned = source.split(WRITTEN_REFLECTION_TEST).join('')
  const found = FORBIDDEN_COLUMNS.filter((column) => {
    const quoted = scanned.includes(`"${column}"`)
    const selected = new RegExp(`\\b${column}\\s*:\\s*true\\b`).test(scanned)
    const dotted =
      !NAMES_THAT_ARE_ALSO_REQUEST_FIELDS.has(column) &&
      new RegExp(`\\b[A-Za-z_]\\w*\\.${column}\\b`).test(scanned)
    return quoted || selected || dotted
  })
  const tables = FORBIDDEN_TABLES.filter((table) => scanned.includes(table))
  return [...found, ...tables].sort()
}

describe('[admin] forbidden columns', () => {
  it('Given every source file of the admin module, should read no content, safety, birth or location column beyond the recorded legacy reads', () => {
    const reads = Object.fromEntries(
      sourceFiles(ADMIN_MODULE)
        .map((path) => [relative(ADMIN_MODULE, path), readsOf(readFileSync(path, 'utf-8'))] as const)
        .filter(([, columns]) => columns.length > 0),
    )

    expect(reads).toEqual(LEGACY_READS)
  })

  it('Given a query selecting a reflection, a dream, an answer or a coordinate, should catch each form', () => {
    expect(readsOf('SELECT m."reflection" FROM "MoodEntry" m')).toEqual(['reflection'])
    expect(readsOf('SELECT d.text FROM "DreamEntry" d')).toEqual(['text'])
    expect(readsOf("select: { answers: true, placeLat: true }")).toEqual(['answers', 'placeLat'])
    expect(readsOf('WHERE m."safetyFlag" IS NOT NULL')).toEqual(['safetyFlag'])
    expect(readsOf('FROM "UserLocationCell" c')).toEqual(['UserLocationCell'])
    expect(readsOf('SELECT i."body", i."contextJson" FROM "InsightItem" i')).toEqual(['body', 'contextJson'])
  })

  it('Given the written-reflection test, should allow only the boolean computed in SQL', () => {
    expect(readsOf(`COUNT(*) FILTER (WHERE ${WRITTEN_REFLECTION_TEST})`)).toEqual([])
    expect(readsOf(`COUNT(*) FILTER (WHERE ${WRITTEN_REFLECTION_TEST}), m."reflection"`)).toEqual(['reflection'])
  })
})
