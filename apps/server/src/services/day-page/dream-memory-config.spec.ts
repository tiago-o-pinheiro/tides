import { afterEach, describe, expect, it, vi } from 'vitest'
import { dreamMemoryConfig, dreamMemoryReaches } from './dream-memory-config'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[dreamMemoryConfig]', () => {
  it('Given DREAM_MEMORY unset, should read off', () => {
    vi.stubEnv('DREAM_MEMORY', '')
    expect(dreamMemoryConfig.mode()).toBe('off')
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
  ])('Given DREAM_MEMORY=%j, should read %s', (raw, mode) => {
    vi.stubEnv('DREAM_MEMORY', raw)
    expect(dreamMemoryConfig.mode()).toBe(mode)
  })
})

describe('[dreamMemoryReaches]', () => {
  it('Given off, should reach nobody, admins included', () => {
    vi.stubEnv('ADMIN_EMAILS', 'tiago@example.com')
    expect(dreamMemoryReaches('off', 'tiago@example.com')).toBe(false)
  })

  it('Given admins, should reach only an ADMIN_EMAILS account, case-insensitively', () => {
    vi.stubEnv('ADMIN_EMAILS', 'Tiago@Example.com, other@example.com')
    expect(dreamMemoryReaches('admins', 'tiago@example.com')).toBe(true)
    expect(dreamMemoryReaches('admins', 'OTHER@example.com ')).toBe(true)
    expect(dreamMemoryReaches('admins', 'someone@example.com')).toBe(false)
    expect(dreamMemoryReaches('admins', null)).toBe(false)
  })

  it('Given all, should reach every account, with or without an email', () => {
    vi.stubEnv('ADMIN_EMAILS', '')
    expect(dreamMemoryReaches('all', null)).toBe(true)
    expect(dreamMemoryReaches('all', 'someone@example.com')).toBe(true)
  })
})
