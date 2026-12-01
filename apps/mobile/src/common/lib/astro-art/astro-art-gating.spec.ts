import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { ASTRO_ART_KEYS } from './astro-art.types'
import { ASTRO_ART } from './index'

const SRC_DIR = join(__dirname, '..', '..', '..')
const ANDROID_FILE = 'astro-art-sources.android.ts'
const DEFAULT_FILE = join(__dirname, 'astro-art-sources.ts')
const GATING_SPEC = 'astro-art-gating.spec.ts'

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })

const SOURCE_FILES = walk(SRC_DIR).filter((path) => /\.(ts|tsx)$/.test(path))
const IMPORT_ANDROID = /(?:from|import|require\()\s*\(?\s*['"][^'"]*\.android(?:\.ts)?['"]/

describe('[astro-art] gating', () => {
  it('Given the index, should resolve the default set: unavailable with every source null', () => {
    expect(ASTRO_ART.available).toBe(false)
    ASTRO_ART_KEYS.forEach((key) => expect(ASTRO_ART.sources[key]).toBeNull())
  })

  it('Given the source tree, should reference assets/images/astro only from the android file', () => {
    const mentions = SOURCE_FILES.filter(
      (path) => !path.endsWith(GATING_SPEC) && readFileSync(path, 'utf8').includes('assets/images/astro'),
    )
    expect(mentions.map((path) => path.split('/').pop())).toEqual([ANDROID_FILE])
  })

  it('Given the source tree, should import no .android path explicitly outside its own spec', () => {
    const offenders = SOURCE_FILES.filter(
      (path) =>
        !path.endsWith('astro-art-sources.android.spec.ts') &&
        !path.endsWith(GATING_SPEC) &&
        IMPORT_ANDROID.test(readFileSync(path, 'utf8')),
    )
    expect(offenders).toEqual([])
  })

  it('Given the default sources file, should import no image and no asset', () => {
    const source = readFileSync(DEFAULT_FILE, 'utf8')
    expect(source).not.toMatch(/\.(webp|png|jpe?g)['"]/)
    expect(source).not.toMatch(/require\(/)
    expect(source).not.toMatch(/assets\//)
  })

  it('Given the index, should never re-export the android file', () => {
    expect(readFileSync(join(__dirname, 'index.ts'), 'utf8')).not.toContain('.android')
    expect(ANDROID_FILE).toBe('astro-art-sources.android.ts')
  })
})
