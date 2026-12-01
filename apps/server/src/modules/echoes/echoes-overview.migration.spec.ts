import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(join(__dirname, '../../../prisma/migrations/20261029180000_echoes_overview/migration.sql'), 'utf8')

describe('3A migration', () => {
  it('only adds a nullable source fingerprint, leaving existing rows and dream tables alone', () => {
    expect(sql.trim()).toBe('ALTER TABLE "UserMemoryFact" ADD COLUMN "sourceTextHash" TEXT;')
    expect(sql).not.toMatch(/\b(DROP|RENAME|DELETE|TRUNCATE|UPDATE|NOT NULL)\b|ALTER COLUMN|ALTER TYPE/i)
    expect(sql).not.toContain('Dream')
  })
})
