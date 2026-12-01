import { describe, expect, it } from 'vitest'
import { isQuestionsEnabled } from './questions-enabled'

describe('[isQuestionsEnabled]', () => {
  it('Given no user, should read as dark', () => {
    expect(isQuestionsEnabled(null)).toBe(false)
    expect(isQuestionsEnabled(undefined)).toBe(false)
  })

  it('Given a user cached before the field existed, should read as dark rather than as unknown', () => {
    expect(isQuestionsEnabled({})).toBe(false)
  })

  it('Given the server said false, should read as dark', () => {
    expect(isQuestionsEnabled({ questionsEnabled: false })).toBe(false)
  })

  it('Given the server said true, should read as lit', () => {
    expect(isQuestionsEnabled({ questionsEnabled: true })).toBe(true)
  })
})
