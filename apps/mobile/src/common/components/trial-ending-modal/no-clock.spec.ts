import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * The moment states a length that is already over. Nothing on it may re-render
 * as time passes: `trialEndsAt` reaches it only as a boolean gate, and the
 * value never reaches the screen. A clock read at render time would look
 * correct in every render test — it goes wrong only later, on a device, in the
 * one register the whole surface exists to avoid.
 */

const FORBIDDEN_TIME_SOURCES = [
  'Date.now',
  'new Date',
  'Intl.',
  'toLocaleDateString',
  'toLocaleTimeString',
  'formatDistance',
] as const

const TREE_ROOT = new URL('.', import.meta.url).pathname

const sourceFilesUnder = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFilesUnder(path)
    if (entry.name.includes('.spec.')) return []
    return entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') ? [path] : []
  })

describe('[trial-ending-modal] nothing on the surface is read from the clock', () => {
  const files = sourceFilesUnder(TREE_ROOT)

  it('Given the moment tree, should contain source files to check', () => {
    expect(files.length).toBeGreaterThan(0)
  })

  for (const file of files) {
    it(`Given ${file.slice(TREE_ROOT.length)}, should read no wall-clock value`, () => {
      const source = readFileSync(file, 'utf8')
      const offenders = FORBIDDEN_TIME_SOURCES.filter((token) =>
        source.includes(token),
      )

      expect(offenders).toEqual([])
    })
  }
})
