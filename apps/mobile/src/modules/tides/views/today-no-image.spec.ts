import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = join(__dirname, '..', '..', '..')

const TODAY_COMPOSITION = [
  'modules/tides/views/Today.view.tsx',
  'modules/tides/views/Today.view.styles.ts',
  'modules/tides/components/day-line',
  'modules/tides/components/today-held-view',
  'modules/tides/components/support-offer',
  'modules/tides/components/avatar-button',
  'common/components/moon-dial',
  'common/components/mood-orb',
  'common/components/star-dust',
  'common/components/arrival-block',
  'common/components/wait-line',
] as const

const CELL_IMAGE_IMPORT = /from\s+['"][^'"]*(cell-image|image-cell)[^'"]*['"]/

const isSource = (path: string): boolean =>
  /\.(ts|tsx)$/.test(path) && !/\.spec\.(ts|tsx)$/.test(path)

const sourcesUnder = (path: string): string[] => {
  const absolute = join(SRC, path)
  if (!statSync(absolute).isDirectory()) return [absolute]
  return readdirSync(absolute).flatMap((entry) => sourcesUnder(join(path, entry)))
}

const imageImportingFiles = (paths: readonly string[]): string[] =>
  paths
    .flatMap(sourcesUnder)
    .filter(isSource)
    .filter((file) => CELL_IMAGE_IMPORT.test(readFileSync(file, 'utf8')))
    .map((file) => relative(SRC, file))

describe('[Today] carries no image', () => {
  it('Given every piece Today composes, should find no cell-image or image-cell import', () => {
    expect(imageImportingFiles(TODAY_COMPOSITION)).toEqual([])
  })

  it('Given the check, should catch both import paths', () => {
    expect(CELL_IMAGE_IMPORT.test("import { CellCover } from '../../common/components/cell-image'")).toBe(true)
    expect(CELL_IMAGE_IMPORT.test("import { pickImageCell } from '../../common/lib/image-cell'")).toBe(true)
    expect(CELL_IMAGE_IMPORT.test("import { MoodOrb } from '../../common/components/mood-orb'")).toBe(false)
  })
})
