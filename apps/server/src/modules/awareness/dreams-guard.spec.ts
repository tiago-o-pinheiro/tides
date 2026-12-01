import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const DREAM_MODEL_REFERENCE = /dreamEntry|DreamEntry|dream_entry/

const sourceFilesUnder = (directory: string): string[] =>
  readdirSync(directory).flatMap((name) => {
    const path = join(directory, name)
    if (statSync(path).isDirectory()) return sourceFilesUnder(path)
    return path.endsWith('.ts') && !path.endsWith('.spec.ts') ? [path] : []
  })

export const filesReferencingDreamModel = (files: readonly string[], read: (path: string) => string): string[] =>
  files.filter((file) => DREAM_MODEL_REFERENCE.test(read(file)))

const serverSource = resolve(__dirname, '../..')
const guardedDirectories = [
  join(serverSource, 'modules/awareness'),
  ...readdirSync(join(serverSource, 'services'))
    .filter((name) => name.startsWith('awareness'))
    .map((name) => join(serverSource, 'services', name)),
]

describe('[dreams guard]', () => {
  it('Given the awareness engine sources, should never reference the dream model', () => {
    const files = guardedDirectories.flatMap(sourceFilesUnder)

    expect(files.length).toBeGreaterThan(0)
    expect(filesReferencingDreamModel(files, (path) => readFileSync(path, 'utf8'))).toEqual([])
  })

  it.each(['prisma.dreamEntry.findMany(', 'type X = Prisma.DreamEntryWhereInput', 'FROM dream_entry'])(
    'Given a planted reference %s, should name the offending file',
    (planted) => {
      expect(filesReferencingDreamModel(['planted.ts', 'clean.ts'], (path) => (path === 'planted.ts' ? planted : 'const a = 1'))).toEqual([
        'planted.ts',
      ])
    },
  )
})
