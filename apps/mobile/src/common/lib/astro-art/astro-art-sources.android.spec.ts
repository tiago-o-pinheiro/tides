import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { ASTRO_ART_KEYS } from './astro-art.types'
import { ASTRO_ART } from './astro-art-sources.android'

const ASTRO_DIR = join(__dirname, '..', '..', '..', '..', 'assets', 'images', 'astro')

describe('[astro-art] android sources', () => {
  it('Given the android set, should be available and hold exactly the 7 keys', () => {
    expect(ASTRO_ART.available).toBe(true)
    expect(Object.keys(ASTRO_ART.sources).sort()).toEqual([...ASTRO_ART_KEYS].sort())
  })

  it('Given the art directory exists, should resolve every key and hold exactly 7 files', () => {
    if (!existsSync(ASTRO_DIR)) return
    ASTRO_ART_KEYS.forEach((key) => expect(ASTRO_ART.sources[key]).toBeTruthy())
    expect(readdirSync(ASTRO_DIR).sort()).toEqual(ASTRO_ART_KEYS.map((key) => `${key}.webp`).sort())
    expect(readdirSync(ASTRO_DIR)).toHaveLength(7)
  })
})
