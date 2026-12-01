import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const SOURCE_ROOT = path.join(import.meta.dirname, '..', '..')
const STYLEGUIDE_ROOT_IMPORT = /from\s+['"]@tides\/styleguide['"]/

const sourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(entryPath)
    return /\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.spec.ts') ? [entryPath] : []
  })

describe('[apps/web imports]', () => {
  it('Given the styleguide root re-exports Reanimated, should import only its subpaths', () => {
    const offenders = sourceFiles(SOURCE_ROOT).filter((file) =>
      STYLEGUIDE_ROOT_IMPORT.test(readFileSync(file, 'utf8')),
    )

    expect(offenders.map((file) => path.relative(SOURCE_ROOT, file))).toEqual([])
  })
})
