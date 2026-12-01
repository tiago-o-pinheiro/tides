import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  join(
    __dirname,
    '../../../../prisma/migrations/20260831124741_add_question_set_response/migration.sql',
  ),
  'utf-8',
)

const schema = readFileSync(join(__dirname, '../../../../prisma/schema.prisma'), 'utf-8')

const model = schema.slice(
  schema.indexOf('model QuestionSetResponse {'),
  schema.indexOf('}', schema.indexOf('model QuestionSetResponse {')),
)

describe('[QuestionSetResponse migration.sql]', () => {
  // Prisma's default is Restrict. Without the cascade, DeleteMeUseCase's single
  // userRepository.delete throws for every user who ever answered — which
  // surfaces as those users being unable to delete their account, not as a
  // quiet leftover row.
  it('Given the shipped migration SQL, should declare ON DELETE CASCADE on the userId foreign key', () => {
    expect(sql).toMatch(
      /ALTER TABLE "QuestionSetResponse" ADD CONSTRAINT "QuestionSetResponse_userId_fkey" FOREIGN KEY \("userId"\) REFERENCES "User"\("id"\) ON DELETE CASCADE/,
    )
  })

  it('Given the shipped migration SQL, should index the table by user and recency', () => {
    expect(sql).toMatch(
      /CREATE INDEX "QuestionSetResponse_userId_createdAt_idx" ON "QuestionSetResponse"\("userId", "createdAt" DESC\)/,
    )
  })
})

describe('[QuestionSetResponse schema.prisma]', () => {
  it('Given the model, should declare onDelete: Cascade on its User relation', () => {
    expect(model).toMatch(/user User @relation\(fields: \[userId\], references: \[id\], onDelete: Cascade\)/)
  })

  it('Given the model, should declare no numeric column — a column of numbers is one pass from a total', () => {
    const columnTypes = [...model.matchAll(/^\s{2}\w+\s+(\w+)/gm)].map((match) => match[1])
    expect(columnTypes).not.toContain('Int')
    expect(columnTypes).not.toContain('Float')
    expect(columnTypes).not.toContain('Decimal')
    expect(columnTypes).not.toContain('BigInt')
  })
})
