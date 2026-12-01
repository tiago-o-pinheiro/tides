import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ADMIN_SUPPRESSION_MIN_PEOPLE, suppressBelowMinimumPeople } from './_admin-suppression'

const ADMIN_MODULE = join(__dirname, '..')
const HELPER = 'use-cases/_admin-suppression.ts'
const BUILDS_A_CELL = /suppressed\s*:/
const COMPARES_TO_THE_MINIMUM = /[<>]=?\s*(ADMIN_SUPPRESSION_MIN_PEOPLE|[45]\b)/

const sourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [path] : []
  })

describe('[suppressBelowMinimumPeople]', () => {
  it('Given the minimum, should be five distinct people', () => {
    expect(ADMIN_SUPPRESSION_MIN_PEOPLE).toBe(5)
  })

  it('Given nobody behind a count, should show the zero, since it describes no one', () => {
    expect(suppressBelowMinimumPeople(0, 0)).toEqual({ suppressed: false, count: 0 })
  })

  it.each([
    ['one person', 1],
    ['four people', 4],
  ])('Given %s behind a count, should replace it and send no count', (_label, people) => {
    const cell = suppressBelowMinimumPeople(9, people)

    expect(cell).toEqual({ suppressed: true })
    expect('count' in cell).toBe(false)
  })

  it('Given five distinct people behind a count, should show the count', () => {
    expect(suppressBelowMinimumPeople(9, 5)).toEqual({ suppressed: false, count: 9 })
  })

  it('Given the admin module, should build and threshold suppressible cells only in this helper', () => {
    const elsewhere = sourceFiles(ADMIN_MODULE)
      .map((path) => [relative(ADMIN_MODULE, path), readFileSync(path, 'utf-8')] as const)
      .filter(([path]) => path !== HELPER)
      .filter(([, source]) => BUILDS_A_CELL.test(source) || COMPARES_TO_THE_MINIMUM.test(source))
      .map(([path]) => path)

    expect(elsewhere).toEqual([])
  })
})
