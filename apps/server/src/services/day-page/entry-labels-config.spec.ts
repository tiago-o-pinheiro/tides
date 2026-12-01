import { afterEach, describe, expect, it, vi } from 'vitest'
import { entryLabelsConfig, entryLabelsReaches } from './entry-labels-config'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[entryLabelsConfig]', () => {
  it('Given ENTRY_LABELS unset, should read off', () => {
    vi.stubEnv('ENTRY_LABELS', '')
    expect(entryLabelsConfig.mode()).toBe('off')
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
  ])('Given ENTRY_LABELS=%j, should read %s', (raw, mode) => {
    vi.stubEnv('ENTRY_LABELS', raw)
    expect(entryLabelsConfig.mode()).toBe(mode)
  })
})

describe('[entryLabelsReaches]', () => {
  it('Given off, should reach nobody, admins included', () => {
    vi.stubEnv('ADMIN_EMAILS', 'tiago@example.com')
    expect(entryLabelsReaches('off', 'tiago@example.com')).toBe(false)
  })

  it('Given admins, should reach only an ADMIN_EMAILS account, case-insensitively', () => {
    vi.stubEnv('ADMIN_EMAILS', 'Tiago@Example.com, other@example.com')
    expect(entryLabelsReaches('admins', 'tiago@example.com')).toBe(true)
    expect(entryLabelsReaches('admins', 'OTHER@example.com ')).toBe(true)
    expect(entryLabelsReaches('admins', 'someone@example.com')).toBe(false)
    expect(entryLabelsReaches('admins', null)).toBe(false)
  })

  it('Given all, should reach every account, with or without an email', () => {
    vi.stubEnv('ADMIN_EMAILS', '')
    expect(entryLabelsReaches('all', null)).toBe(true)
    expect(entryLabelsReaches('all', 'someone@example.com')).toBe(true)
  })
})
