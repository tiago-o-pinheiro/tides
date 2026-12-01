import { afterEach, describe, expect, it, vi } from 'vitest'
import { entryReplyConfig, entryReplyReaches } from './entry-reply-config'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[entryReplyConfig]', () => {
  it('Given ENTRY_REPLY unset, should read off', () => {
    vi.stubEnv('ENTRY_REPLY', '')
    expect(entryReplyConfig.mode()).toBe('off')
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
  ])('Given ENTRY_REPLY=%j, should read %s', (raw, mode) => {
    vi.stubEnv('ENTRY_REPLY', raw)
    expect(entryReplyConfig.mode()).toBe(mode)
  })
})

describe('[entryReplyReaches]', () => {
  it('Given off, should reach nobody, admins included', () => {
    vi.stubEnv('ADMIN_EMAILS', 'tiago@example.com')
    expect(entryReplyReaches('off', 'tiago@example.com')).toBe(false)
  })

  it('Given admins, should reach only an ADMIN_EMAILS account, case-insensitively', () => {
    vi.stubEnv('ADMIN_EMAILS', 'Tiago@Example.com, other@example.com')
    expect(entryReplyReaches('admins', 'tiago@example.com')).toBe(true)
    expect(entryReplyReaches('admins', 'OTHER@example.com ')).toBe(true)
    expect(entryReplyReaches('admins', 'someone@example.com')).toBe(false)
    expect(entryReplyReaches('admins', null)).toBe(false)
  })

  it('Given all, should reach every account, with or without an email', () => {
    vi.stubEnv('ADMIN_EMAILS', '')
    expect(entryReplyReaches('all', null)).toBe(true)
    expect(entryReplyReaches('all', 'someone@example.com')).toBe(true)
  })
})
