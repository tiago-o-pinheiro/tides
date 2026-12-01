import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const MODULE_ROOT = __dirname
const SHARED_TYPES = resolve(
  __dirname,
  '../../../../../packages/models/src/types/questions.ts',
)

// No total, sum, mean, index, percentage, band, category, level, cutoff or
// threshold — not computed, not stored, not in a fixture. "No score is ever
// computed" is what carries the health-app verdict, so it is enforced here
// rather than remembered (phase-7-questionnaire-spec.md §18.4, §18.5).
const FORBIDDEN = [
  'total',
  'sum',
  'mean',
  'average',
  'index',
  'indices',
  'percentage',
  'percent',
  'band',
  'level',
  'cutoff',
  'threshold',
  'score',
  'tally',
]

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return walk(path)
    return entry.isFile() && path.endsWith('.ts') ? [path] : []
  })

// Comments are stripped first: the comments that explain this ban have to be
// allowed to name the thing they ban.
const stripComments = (source: string): string =>
  source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^[ \t]*\/\/.*$/gm, ' ')

// Spec files are excluded because a guard that names the words it bans cannot
// scan itself. What the specs can carry is covered structurally instead: every
// fixture has to satisfy a schema, and questions.schema.spec.ts asserts those
// schemas declare no numeric field at all.
const files = [...walk(MODULE_ROOT).filter((path) => !path.endsWith('.spec.ts')), SHARED_TYPES]

describe('[questions] nothing computes a score (Q1)', () => {
  for (const file of files) {
    const name = relative(resolve(MODULE_ROOT, '../../..'), file)
    it(`Given ${name}, should name no aggregate`, () => {
      const code = stripComments(readFileSync(file, 'utf-8'))
      const found = FORBIDDEN.filter((word) =>
        new RegExp(`\\b${word}\\b`, 'i').test(code),
      )
      expect(found).toEqual([])
    })
  }

  it('Given the module, should scan more than the files that happen to exist today', () => {
    expect(files.length).toBeGreaterThan(8)
  })
})
