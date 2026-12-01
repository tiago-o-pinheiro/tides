import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const SERVER_SOURCE = join(__dirname, '../..')
const DREAM_MODULE = __dirname

const sourceFilesUnder = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFilesUnder(path)
    return /\.ts$/.test(entry.name) && !/\.spec\.ts$/.test(entry.name) ? [path] : []
  })

const PLACES_ALLOWED_TO_NAME_DREAMS = [
  'modules/admin/repositories/admin-engagement.repository.ts',
  'core/entity-repository/entity.repository.ts',
  'modules/user/use-cases/export-me.use-case.ts',
  'modules/day-page/repositories/label-sources.repository.ts',
  'modules/day-page/repositories/user-label.repository.ts',
  'modules/echoes/repositories/echoes-overview.repository.ts',
  'modules/user/repositories/day-page-export.repository.ts',
  'scripts/seed-app-review.ts',
  'server/api-routers/api.router.ts',
]

describe('[dream-entry] isolation', () => {
  it('keeps dreams out of waking facts, replies, awareness, affect and weekly dispatch', () => {
    const source = sourceFilesUnder(DREAM_MODULE).map((path) => readFileSync(path, 'utf-8')).join('\n')
    expect(source).not.toMatch(/userMemoryFact\.(create|upsert|update)|recordMemoryFact|DispatchInsightUseCase|assembleMemoryContext|dispatchWeekly|postReply/)
    expect(source).toContain("'memory-dream'")
  })

  it('Given the rest of the server, should read dreams only for the export and the admin weekly count — never for insights, patterns, the weekly reflection or memory', () => {
    const unexpectedReaders = sourceFilesUnder(SERVER_SOURCE)
      .filter((path) => !path.startsWith(DREAM_MODULE))
      .filter((path) => /dreamEntry|DreamEntry/.test(readFileSync(path, 'utf-8')))
      .map((path) => relative(SERVER_SOURCE, path))
      .filter((path) => !PLACES_ALLOWED_TO_NAME_DREAMS.includes(path))

    expect(unexpectedReaders).toEqual([])
  })
})
