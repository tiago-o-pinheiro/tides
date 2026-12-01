import { afterEach, describe, expect, it, vi } from 'vitest'
import { entryReplyAnswerConfig, entryReplyAnswerReaches } from './entry-reply-answer-config'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[entryReplyAnswerConfig]', () => {
  it('Given ENTRY_REPLY_ANSWER unset, should read off', () => {
    vi.stubEnv('ENTRY_REPLY_ANSWER', '')
    expect(entryReplyAnswerConfig.mode()).toBe('off')
  })

  it.each([
    ['off', 'off'],
    ['admins', 'admins'],
    ['all', 'all'],
    [' Admins ', 'admins'],
    ['ALL', 'all'],
    ['on', 'off'],
    ['1', 'off'],
    ['everyone', 'off'],
  ])('Given ENTRY_REPLY_ANSWER=%j, should read %s', (raw, mode) => {
    vi.stubEnv('ENTRY_REPLY_ANSWER', raw)
    expect(entryReplyAnswerConfig.mode()).toBe(mode)
  })
})

describe('[entryReplyAnswerReaches]', () => {
  it('Given off, should reach nobody, admins included', () => {
    vi.stubEnv('ADMIN_EMAILS', 'tiago@example.com')
    expect(entryReplyAnswerReaches('off', 'tiago@example.com')).toBe(false)
  })

  it('Given admins, should reach only an ADMIN_EMAILS account, case-insensitively', () => {
    vi.stubEnv('ADMIN_EMAILS', 'Tiago@Example.com, other@example.com')
    expect(entryReplyAnswerReaches('admins', 'tiago@example.com')).toBe(true)
    expect(entryReplyAnswerReaches('admins', 'OTHER@example.com ')).toBe(true)
    expect(entryReplyAnswerReaches('admins', 'someone@example.com')).toBe(false)
    expect(entryReplyAnswerReaches('admins', null)).toBe(false)
  })

  it('Given all, should reach every account, with or without an email', () => {
    vi.stubEnv('ADMIN_EMAILS', '')
    expect(entryReplyAnswerReaches('all', null)).toBe(true)
    expect(entryReplyAnswerReaches('all', 'someone@example.com')).toBe(true)
  })
})
