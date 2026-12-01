import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  join(__dirname, '../../../prisma/migrations/20261027140000_day_page/migration.sql'),
  'utf-8',
)

const alterStatements = sql.split('\n').filter((line) => line.startsWith('ALTER TABLE'))

describe('[day_page migration.sql]', () => {
  it('Given the migration, should destroy and retype nothing', () => {
    expect(sql).not.toMatch(/\bDROP\b/i)
    expect(sql).not.toMatch(/ALTER TYPE/i)
    expect(sql).not.toMatch(/ALTER COLUMN/i)
    expect(sql).not.toMatch(/\bRENAME\b/i)
  })

  it('Given the migration, should alter an existing table only by adding a nullable column or a foreign key', () => {
    const alterations = alterStatements.filter((line) => !line.includes('ADD CONSTRAINT'))
    expect(alterations).toEqual(['ALTER TABLE "UserMemoryFact" ADD COLUMN     "extractionVersion" TEXT;'])
  })

  it('Given the migration, should create only the four new tables', () => {
    expect([...sql.matchAll(/CREATE TABLE "(\w+)"/g)].map((match) => match[1])).toEqual([
      'UserLabel',
      'LabelMention',
      'ThreadChoice',
      'EntryReply',
    ])
  })

  it('Given the migration, should cascade every foreign key on user and entry delete', () => {
    const constraints = alterStatements.filter((line) => line.includes('ADD CONSTRAINT'))
    expect(constraints.length).toBeGreaterThan(0)
    for (const line of constraints) expect(line).toContain('ON DELETE CASCADE')
  })
})
