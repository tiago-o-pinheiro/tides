import type { FastifyBaseLogger } from 'fastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { describeAiSettings, logAiSettings, MODERATION_OFF_WARNING } from './ai-settings-boot-check'

const AI_ENV_KEYS = [
  'AI_PROVIDER',
  'AI_MODEL_LIGHT',
  'AI_MODEL_STANDARD',
  'AI_MODEL_DEEP',
  'AI_MODEL_READING',
  'AI_MODEL_REPLY',
  'AI_MODEL_VERIFY',
  'OPENAI_API_KEY',
  'OPENAI_MODEL',
  'OPENAI_MODEL_PREMIUM',
  'OPENROUTER_API_KEY',
  'GEMINI_API_KEY',
] as const

const SECRET = 'sk-secret-never-logged'

beforeEach(() => {
  for (const key of AI_ENV_KEYS) vi.stubEnv(key, undefined)
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[describeAiSettings]', () => {
  it("Given prod's env, should summarise gpt-4o-mini on every effort with moderation on and no warnings", () => {
    vi.stubEnv('OPENAI_API_KEY', SECRET)

    expect(describeAiSettings()).toEqual({
      summary: '[ai] provider=openai light=gpt-4o-mini standard=gpt-4o-mini deep=gpt-4o-mini reading=gpt-4o-mini reply=gpt-4o-mini verify=gpt-4o-mini moderation=on',
      warnings: [],
    })
  })

  it('Given a light model override, should show it on the light effort only', () => {
    vi.stubEnv('OPENAI_API_KEY', SECRET)
    vi.stubEnv('AI_MODEL_LIGHT', 'gpt-4.1-nano')

    expect(describeAiSettings().summary).toBe(
      '[ai] provider=openai light=gpt-4.1-nano standard=gpt-4o-mini deep=gpt-4o-mini reading=gpt-4o-mini reply=gpt-4o-mini verify=gpt-4.1-nano moderation=on',
    )
  })

  it('Given a stale AI_PROVIDER, should report no provider and list the known ones', () => {
    vi.stubEnv('AI_PROVIDER', 'ollama')
    vi.stubEnv('OPENAI_API_KEY', SECRET)

    const report = describeAiSettings()

    expect(report.summary).toMatch(/^\[ai\] provider=none /)
    expect(report.warnings).toEqual([
      '[ai] AI is not configured: AI_PROVIDER names no known provider (openai, openrouter, gemini); every AI surface falls back to canned prose',
    ])
  })

  it("Given openrouter with neither key nor model, should name both missing variables and warn that moderation is off", () => {
    vi.stubEnv('AI_PROVIDER', 'openrouter')

    const report = describeAiSettings()

    expect(report.summary).toBe(
      '[ai] provider=openrouter light=none standard=none deep=none reading=none reply=none verify=none moderation=OFF',
    )
    expect(report.warnings).toEqual([
      '[ai] AI is not configured: openrouter is missing OPENROUTER_API_KEY and AI_MODEL_STANDARD; every AI surface falls back to canned prose',
      MODERATION_OFF_WARNING,
    ])
  })

  it('Given gemini fully configured but no OPENAI_API_KEY, should warn only that moderation is off', () => {
    vi.stubEnv('AI_PROVIDER', 'gemini')
    vi.stubEnv('GEMINI_API_KEY', SECRET)
    vi.stubEnv('AI_MODEL_STANDARD', 'gemini-2.5-flash')

    expect(describeAiSettings()).toEqual({
      summary:
        '[ai] provider=gemini light=gemini-2.5-flash standard=gemini-2.5-flash deep=gemini-2.5-flash reading=gemini-2.5-flash reply=gemini-2.5-flash verify=gemini-2.5-flash moderation=OFF',
      warnings: [MODERATION_OFF_WARNING],
    })
  })

  it('Given any configuration, should never include an API key', () => {
    vi.stubEnv('AI_PROVIDER', 'openrouter')
    vi.stubEnv('OPENROUTER_API_KEY', SECRET)
    vi.stubEnv('OPENAI_API_KEY', SECRET)

    expect(JSON.stringify(describeAiSettings())).not.toContain(SECRET)
  })
})

describe('[logAiSettings]', () => {
  it('Given a configured provider, should log the summary at info and nothing at warn', () => {
    vi.stubEnv('OPENAI_API_KEY', SECRET)
    const log = { info: vi.fn(), warn: vi.fn() }

    logAiSettings(log as unknown as FastifyBaseLogger)

    expect(log.info).toHaveBeenCalledWith(
      { event: 'ai.settings' },
      '[ai] provider=openai light=gpt-4o-mini standard=gpt-4o-mini deep=gpt-4o-mini reading=gpt-4o-mini reply=gpt-4o-mini verify=gpt-4o-mini moderation=on',
    )
    expect(log.warn).not.toHaveBeenCalled()
  })

  it('Given an unconfigured provider and no moderation key, should log each warning at warn', () => {
    vi.stubEnv('AI_PROVIDER', 'gemini')
    const log = { info: vi.fn(), warn: vi.fn() }

    logAiSettings(log as unknown as FastifyBaseLogger)

    expect(log.warn).toHaveBeenCalledTimes(2)
    expect(log.warn).toHaveBeenLastCalledWith({ event: 'ai.settings_warning' }, MODERATION_OFF_WARNING)
  })
})
