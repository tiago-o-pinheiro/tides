import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  join(
    __dirname,
    '../../../../prisma/migrations/20260901120000_add_user_questions_consent/migration.sql',
  ),
  'utf-8',
)

const schema = readFileSync(join(__dirname, '../../../../prisma/schema.prisma'), 'utf-8')

const userModel = schema.slice(
  schema.indexOf('model User {'),
  schema.indexOf('\n}', schema.indexOf('model User {')),
)

describe('[user questions-consent migration.sql]', () => {
  it('Given the migration, should only add columns — a consent migration that drops or narrows anything breaks a shipped client silently', () => {
    const statements = sql
      .split(';')
      .map((statement) => statement.trim())
      .filter((statement) => statement.length > 0)
      .join(' ')

    expect(statements).not.toMatch(/\bDROP\b/i)
    expect(statements).not.toMatch(/\bALTER COLUMN\b/i)
    expect(statements).not.toMatch(/\bRENAME\b/i)
  })

  it('Given each added column, should be nullable and carry no default — an existing row must read as never asked, never as consented', () => {
    for (const column of [
      'questionsConsentAt',
      'questionsConsentVersion',
      'questionsConsentDecision',
    ]) {
      const added = new RegExp(`ADD COLUMN\\s+"${column}"\\s+[A-Z0-9()]+`, 'i').exec(sql)
      expect({ column, added: added !== null }).toEqual({ column, added: true })
    }
    expect(sql).not.toMatch(/NOT NULL/i)
    expect(sql).not.toMatch(/DEFAULT/i)
  })
})

describe('[user questions-consent schema.prisma]', () => {
  it('Given the model, should declare all three columns optional — null is "never asked", and an existing user is never migrated into a consent', () => {
    expect(userModel).toMatch(/questionsConsentAt\s+DateTime\?/)
    expect(userModel).toMatch(/questionsConsentVersion\s+String\?/)
    expect(userModel).toMatch(/questionsConsentDecision\s+String\?/)
  })

  it('Given the model, should give none of the three a default — a default is a migration of every existing row by another name', () => {
    const consentLines = userModel
      .split('\n')
      .filter((line) => line.includes('questionsConsent'))

    expect(consentLines).toHaveLength(3)
    for (const line of consentLines) expect(line).not.toMatch(/@default/)
  })
})
