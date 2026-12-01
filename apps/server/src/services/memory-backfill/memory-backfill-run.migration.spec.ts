import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  join(
    __dirname,
    '../../../prisma/migrations/20260819142832_memory_backfill_run/migration.sql',
  ),
  'utf-8',
)

describe('[MemoryBackfillRun migration.sql]', () => {
  it('Given the shipped migration SQL, should declare ON DELETE CASCADE on the userId foreign key', () => {
    expect(sql).toMatch(
      /ALTER TABLE "MemoryBackfillRun" ADD CONSTRAINT "MemoryBackfillRun_userId_fkey" FOREIGN KEY \("userId"\) REFERENCES "User"\("id"\) ON DELETE CASCADE/,
    )
  })

  it('Given the shipped migration SQL, should declare a composite unique index on (userId, trigger)', () => {
    expect(sql).toMatch(
      /CREATE UNIQUE INDEX "MemoryBackfillRun_userId_trigger_key" ON "MemoryBackfillRun"\("userId", "trigger"\)/,
    )
  })
})
