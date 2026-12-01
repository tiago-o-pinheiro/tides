import { afterEach, describe, expect, it, vi } from 'vitest'
import { weeklySkyImageConfig, weeklySkyImageReaches } from './weekly-sky-image-config'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[weeklySkyImageConfig.mode]', () => {
  it('Given WEEKLY_SKY_IMAGE unset, should read off', () => {
    vi.stubEnv('WEEKLY_SKY_IMAGE', '')
    expect(weeklySkyImageConfig.mode()).toBe('off')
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
  ])('Given WEEKLY_SKY_IMAGE=%j, should read %s', (raw, mode) => {
    vi.stubEnv('WEEKLY_SKY_IMAGE', raw)
    expect(weeklySkyImageConfig.mode()).toBe(mode)
  })
})

describe('[weeklySkyImageConfig.model]', () => {
  it('Given AI_MODEL_IMAGE unset or blank, should default to gpt-image-2', () => {
    vi.stubEnv('AI_MODEL_IMAGE', '')
    expect(weeklySkyImageConfig.model()).toBe('gpt-image-2')
    vi.stubEnv('AI_MODEL_IMAGE', '   ')
    expect(weeklySkyImageConfig.model()).toBe('gpt-image-2')
  })

  it('Given AI_MODEL_IMAGE set, should use it trimmed', () => {
    vi.stubEnv('AI_MODEL_IMAGE', ' gpt-image-3 ')
    expect(weeklySkyImageConfig.model()).toBe('gpt-image-3')
  })
})

describe('[weeklySkyImageConfig.screenEnabled]', () => {
  it('Given WEEKLY_SKY_IMAGE_SCREEN unset, should be on', () => {
    vi.stubEnv('WEEKLY_SKY_IMAGE_SCREEN', '')
    expect(weeklySkyImageConfig.screenEnabled()).toBe(true)
  })

  it.each(['off', '0', 'false', 'no', ' OFF '])(
    'Given WEEKLY_SKY_IMAGE_SCREEN=%j, should be off',
    (raw) => {
      vi.stubEnv('WEEKLY_SKY_IMAGE_SCREEN', raw)
      expect(weeklySkyImageConfig.screenEnabled()).toBe(false)
    },
  )

  it.each(['on', '1', 'true', 'maybe'])(
    'Given WEEKLY_SKY_IMAGE_SCREEN=%j, should stay on',
    (raw) => {
      vi.stubEnv('WEEKLY_SKY_IMAGE_SCREEN', raw)
      expect(weeklySkyImageConfig.screenEnabled()).toBe(true)
    },
  )
})

describe('[weeklySkyImageConfig.imageApiKey]', () => {
  it('Given OPENAI_API_KEY missing or empty, should be null', () => {
    vi.stubEnv('OPENAI_API_KEY', '')
    expect(weeklySkyImageConfig.imageApiKey()).toBeNull()
  })

  it('Given OPENAI_API_KEY set, should return it', () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test')
    expect(weeklySkyImageConfig.imageApiKey()).toBe('sk-test')
  })
})

describe('[weeklySkyImageReaches]', () => {
  it('Given off, should reach nobody, admins included', () => {
    vi.stubEnv('ADMIN_EMAILS', 'tiago@example.com')
    expect(weeklySkyImageReaches('off', 'tiago@example.com')).toBe(false)
  })

  it('Given admins, should reach only an ADMIN_EMAILS account, case-insensitively', () => {
    vi.stubEnv('ADMIN_EMAILS', 'Tiago@Example.com, other@example.com')
    expect(weeklySkyImageReaches('admins', 'tiago@example.com')).toBe(true)
    expect(weeklySkyImageReaches('admins', 'OTHER@example.com ')).toBe(true)
    expect(weeklySkyImageReaches('admins', 'someone@example.com')).toBe(false)
    expect(weeklySkyImageReaches('admins', null)).toBe(false)
  })

  it('Given all, should reach every account, with or without an email', () => {
    vi.stubEnv('ADMIN_EMAILS', '')
    expect(weeklySkyImageReaches('all', null)).toBe(true)
    expect(weeklySkyImageReaches('all', 'someone@example.com')).toBe(true)
  })
})
