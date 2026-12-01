import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import type { ImageBand, ImageCellKey } from './image-cell.types'
import {
  COVER_SOURCES,
  NOTAR_SOURCE,
  PORTRAIT_SOURCES,
  THUMB_SOURCES,
} from './image-sources'

const CELLS_DIR = join(__dirname, '..', '..', '..', '..', 'assets', 'images', 'cells')

const BANDS: readonly ImageBand[] = ['dia', 'tarde', 'noche']
const WORDS = ['radiante', 'agusto', 'bien', 'inquieto', 'triste', 'sinpalabra'] as const

const KEYS: readonly ImageCellKey[] = BANDS.flatMap((band) =>
  WORDS.map((word): ImageCellKey => `${band}/${word}`),
)

const fileOf = (prefix: string, key: ImageCellKey): string =>
  `${prefix}-${key.replace('/', '-')}.webp`

const EXPECTED_FILES = [
  ...KEYS.map((key) => fileOf('cover', key)),
  ...KEYS.map((key) => fileOf('thumb', key)),
  ...BANDS.map((band) => `entrar-${band}.webp`),
  'notar.webp',
].sort()

describe('[image-cell] image sources', () => {
  it('Given the cover map, should hold one source for each of the 18 keys', () => {
    expect(Object.keys(COVER_SOURCES).sort()).toEqual([...KEYS].sort())
    KEYS.forEach((key) => expect(COVER_SOURCES[key]).toBeTruthy())
  })

  it('Given the thumb map, should hold one source for each of the 18 keys', () => {
    expect(Object.keys(THUMB_SOURCES).sort()).toEqual([...KEYS].sort())
    KEYS.forEach((key) => expect(THUMB_SOURCES[key]).toBeTruthy())
  })

  it('Given the portrait map, should hold one source for each of the 3 bands', () => {
    expect(Object.keys(PORTRAIT_SOURCES).sort()).toEqual([...BANDS].sort())
    BANDS.forEach((band) => expect(PORTRAIT_SOURCES[band]).toBeTruthy())
  })

  it('Given notar, should resolve a source', () => {
    expect(NOTAR_SOURCE).toBeTruthy()
  })

  it('Given a cover and its thumb, should be two different files', () => {
    KEYS.forEach((key) => expect(COVER_SOURCES[key]).not.toEqual(THUMB_SOURCES[key]))
  })

  it('Given the 40 expected names, should be all there under assets/images/cells', () => {
    expect(EXPECTED_FILES).toHaveLength(40)
    EXPECTED_FILES.forEach((file) => expect(existsSync(join(CELLS_DIR, file))).toBe(true))
  })

  it('Given the cells directory, should hold exactly the 40 keyed files and nothing else', () => {
    expect(readdirSync(CELLS_DIR).sort()).toEqual(EXPECTED_FILES)
  })
})
