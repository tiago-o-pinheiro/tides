import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const schema = readFileSync(join(__dirname, '../../../../prisma/schema.prisma'), 'utf-8')
const start = schema.indexOf('model EssayState {')
const block = schema.slice(start, schema.indexOf('\n}', start))

describe('[EssayState schema.prisma]', () => {
  it('Given the model, should declare onDelete: Cascade on its User relation', () => {
    expect(block).toMatch(/user User @relation\(fields: \[userId\], references: \[id\], onDelete: Cascade\)/)
  })

  it('Given the model, should be unique per user and essay', () => {
    expect(block).toMatch(/@@unique\(\[userId, essayId\]\)/)
  })
})
