import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  join(__dirname, '../../../../prisma/migrations/20261009160000_add_dream_journal/migration.sql'),
  'utf-8',
)

const schema = readFileSync(join(__dirname, '../../../../prisma/schema.prisma'), 'utf-8')

const modelBlock = (name: string): string => {
  const start = schema.indexOf(`model ${name} {`)
  return schema.slice(start, schema.indexOf('\n}', start))
}

describe('[add_dream_journal migration.sql]', () => {
  it('Given the migration, should only add — no column of an existing table is dropped, renamed or retyped', () => {
    expect(sql).not.toMatch(/DROP|RENAME|ALTER COLUMN/i)
    expect(sql).not.toMatch(/"MoodEntry"/)
  })

  it('Given existing users, should switch the dream journal off for all of them', () => {
    expect(sql).toMatch(
      /ALTER TABLE "User" ADD COLUMN\s+"dreamJournalEnabled" BOOLEAN NOT NULL DEFAULT false;/,
    )
  })

  it('Given an account deletion, should cascade to every dream the account kept', () => {
    expect(sql).toMatch(
      /ALTER TABLE "DreamEntry" ADD CONSTRAINT "DreamEntry_userId_fkey" FOREIGN KEY \("userId"\) REFERENCES "User"\("id"\) ON DELETE CASCADE/,
    )
  })

  it('Given one dream a day, should enforce it with a unique index on user and local day', () => {
    expect(sql).toMatch(
      /CREATE UNIQUE INDEX "DreamEntry_userId_localDayKey_key" ON "DreamEntry"\("userId", "localDayKey"\)/,
    )
  })
})

describe('[DreamEntry schema.prisma]', () => {
  it('Given the model, should declare onDelete: Cascade on its User relation', () => {
    expect(modelBlock('DreamEntry')).toMatch(
      /user User @relation\(fields: \[userId\], references: \[id\], onDelete: Cascade\)/,
    )
  })

  it('Given the model, should hold no intensity or place, and additive memory columns', () => {
    const columns = [...modelBlock('DreamEntry').matchAll(/^\s{2}(\w+)\s+\w+/gm)].map((m) => m[1])
    expect(columns).toEqual([
      'id',
      'userId',
      'localDayKey',
      'capturedAt',
      'moodSlot',
      'descriptor',
      'text',
      'safetyFlag', 'screenedAt', 'screenedTextHash', 'labelledTextHash', 'memoryPromptVersion', 'memoryVersions', 'mentions',
      'createdAt',
      'updatedAt',
      'user',
    ])
  })

  it("Given MoodEntry, should keep its one-per-day rule exactly as 1.1 shipped it", () => {
    expect(modelBlock('MoodEntry')).toMatch(/@@unique\(\[userId, localDayKey\]\)/)
  })
})
