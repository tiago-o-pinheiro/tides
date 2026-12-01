import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'

const sql = readFileSync(
  join(__dirname, '../../../prisma/migrations/20261027160000_entry_reply_turn_check/migration.sql'),
  'utf-8',
)

describe('[entry_reply_turn_check migration.sql]', () => {
  it('Given the migration, should only add a CHECK to EntryReply and drop or retype nothing', () => {
    expect(sql).not.toMatch(/\bDROP\b|ALTER COLUMN|RENAME|ALTER TYPE/i)
    expect(sql).toContain('ALTER TABLE "EntryReply" ADD CONSTRAINT')
  })

  it('Given the migration, should bound turn to the reply cap the app enforces', () => {
    expect(sql).toContain(`CHECK ("turn" BETWEEN 1 AND ${Models.REPLY_TURNS_MAX})`)
  })
})
