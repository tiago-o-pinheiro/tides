import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
const sql = readFileSync(
  join(__dirname, '../../../prisma/migrations/20261030090000_dream_memory/migration.sql'),
  'utf8',
)
const schema = readFileSync(join(__dirname, '../../../prisma/schema.prisma'), 'utf8')
describe('dream memory additive migration', () => {
  it('has no destructive SQL or run table', () => {
    expect(sql).not.toMatch(
      /\b(DROP|TRUNCATE|RENAME)\b|^\s*DELETE\s+FROM|ALTER COLUMN|DreamMemoryRun/im,
    )
    expect(schema).not.toContain('DreamMemoryRun')
  })
  it('adds nullable verdict/hash columns and a defaulted cap', () => {
    for (const name of [
      'safetyFlag',
      'screenedAt',
      'screenedTextHash',
      'labelledTextHash',
      'memoryPromptVersion',
    ]) {
      expect(sql).toMatch(new RegExp(`ADD COLUMN "${name}" (BOOLEAN|TEXT|TIMESTAMP\\(3\\))[,;]`))
    }
    expect(sql).toContain('"memoryVersions" INTEGER NOT NULL DEFAULT 0')
  })
  it('cascades from the user, dream and shared label and indexes both keysets', () => {
    for (const table of ['User', 'DreamEntry', 'UserLabel'])
      expect(sql).toContain(`REFERENCES "${table}"("id") ON DELETE CASCADE`)
    expect(sql).toContain('("dreamEntryId", "labelId")')
    expect(sql).toContain('("labelId", "capturedAt" DESC, "id")')
    expect(sql).toContain('("userId", "capturedAt" DESC, "id")')
    expect(sql).toContain('("userId", "dreamEntryId")')
  })
})
