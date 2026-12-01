import { afterEach, describe, expect, it } from 'vitest'
import { FLAG_REGISTRY, flagSource } from './registry'

const SECRET_SHAPED_ENV = /KEY|SECRET|PEPPER|TOKEN|DATABASE|ADMIN_/

const FLAG_ENVS = FLAG_REGISTRY.map((flag) => flag.env)
const LEGACY_MODEL_ENVS = ['OPENAI_MODEL', 'OPENAI_MODEL_PREMIUM']
const saved = new Map([...FLAG_ENVS, ...LEGACY_MODEL_ENVS].map((env) => [env, process.env[env]]))

const flag = (env: string) => {
  const definition = FLAG_REGISTRY.find((entry) => entry.env === env)
  if (definition === undefined) throw new Error(`${env} is not in the registry`)
  return definition
}

afterEach(() => {
  for (const [env, value] of saved) {
    if (value === undefined) delete process.env[env]
    else process.env[env] = value
  }
})

describe('[flag registry]', () => {
  it('Given every entry, should name no environment variable shaped like a secret', () => {
    expect(FLAG_ENVS.filter((env) => SECRET_SHAPED_ENV.test(env))).toEqual([])
  })

  it('Given the registry, should list each flag once with its class', () => {
    expect(new Set(FLAG_ENVS).size).toBe(FLAG_ENVS.length)
    expect(Object.fromEntries(FLAG_REGISTRY.map((entry) => [entry.env, entry.class]))).toEqual({
      AWARENESS_ENABLED: 'editable',
      QUESTIONS_ENABLED: 'editable',
      DAILY_READING: 'editable',
      ENTRY_LABELS: 'editable',
      DREAM_MEMORY: 'guarded',
      ENTRY_REPLY: 'editable',
      ENTRY_REPLY_ANSWER: 'guarded',
      WEEKLY_SKY_IMAGE: 'guarded',
      VOICE_TRANSCRIBE: 'guarded',
      VOICE_DAILY_GLOBAL_SECONDS: 'guarded',
      VOICE_MAX_CONCURRENT: 'guarded',
      TIDES_PLUS_GLIMPSE_ENABLED: 'editable',
      EMAIL_AUTH_ENABLED: 'editable',
      TIDES_PLUS_PAYWALL_ENABLED: 'guarded',
      TIDES_PLUS_FREE_WHILE_SMALL: 'guarded',
      AI_PROVIDER: 'locked',
      AI_MODEL_LIGHT: 'locked',
      AI_MODEL_STANDARD: 'locked',
      AI_MODEL_DEEP: 'locked',
      AI_MODEL_READING: 'locked',
      AI_MODEL_REPLY: 'locked',
      AI_MODEL_VERIFY: 'locked',
      AI_MODEL_TRANSCRIBE: 'locked',
    })
  })

  it('Given a locked flag, should carry the reason it is locked, and no other flag should', () => {
    for (const entry of FLAG_REGISTRY) {
      if (entry.class === 'locked') expect(entry.lockedReason).toEqual(expect.any(String))
      else expect(entry.lockedReason).toBeNull()
    }
  })

  it('Given no variable set, should report the default as both the source and the effective value', () => {
    for (const env of [...FLAG_ENVS, ...LEGACY_MODEL_ENVS]) delete process.env[env]

    for (const env of ['AWARENESS_ENABLED', 'QUESTIONS_ENABLED', 'DAILY_READING', 'ENTRY_LABELS', 'ENTRY_REPLY', 'TIDES_PLUS_FREE_WHILE_SMALL', 'AI_PROVIDER', 'AI_MODEL_STANDARD']) {
      expect(flagSource(flag(env))).toEqual({ source: 'default', sourceNote: null })
      expect(flag(env).effective()).toBe(flag(env).default)
    }
    expect(flag('TIDES_PLUS_GLIMPSE_ENABLED').effective()).toBe(true)
    expect(flag('EMAIL_AUTH_ENABLED').effective()).toBe(true)
    expect(flag('TIDES_PLUS_PAYWALL_ENABLED').effective()).toBe(true)
    expect(flag('AI_PROVIDER').effective()).toBe('openai')
    expect(flag('DAILY_READING').effective()).toBe('off')
    expect(flag('WEEKLY_SKY_IMAGE').effective()).toBe('off')
  })

  it.each([
    ['admins', 'admins'],
    [' ALL ', 'all'],
    ['on', 'off'],
    ['true', 'off'],
  ])('Given DAILY_READING=%j, should report %s', (raw, expected) => {
    process.env.DAILY_READING = raw
    expect(flag('DAILY_READING').effective()).toBe(expected)
  })

  it('Given free-while-small on, should report the paywall off even though its own variable says on', () => {
    process.env.TIDES_PLUS_PAYWALL_ENABLED = 'true'
    process.env.TIDES_PLUS_FREE_WHILE_SMALL = 'true'

    expect(flagSource(flag('TIDES_PLUS_PAYWALL_ENABLED'))).toEqual({
      source: 'derived',
      sourceNote: 'TIDES_PLUS_FREE_WHILE_SMALL',
    })
    expect(flag('TIDES_PLUS_PAYWALL_ENABLED').effective()).toBe(false)

    process.env.TIDES_PLUS_FREE_WHILE_SMALL = 'false'
    expect(flagSource(flag('TIDES_PLUS_PAYWALL_ENABLED'))).toEqual({ source: 'env', sourceNote: null })
  })

  it('Given the model variables, should report what the server would call, with the unset ones following the standard model', () => {
    process.env.AI_PROVIDER = 'openai'
    process.env.AI_MODEL_STANDARD = 'gpt-4.1-mini'
    process.env.AI_MODEL_DEEP = 'gpt-4.1'
    delete process.env.AI_MODEL_LIGHT

    expect(flag('AI_MODEL_STANDARD').effective()).toBe('gpt-4.1-mini')
    expect(flag('AI_MODEL_DEEP').effective()).toBe('gpt-4.1')
    expect(flag('AI_MODEL_LIGHT').effective()).toBe('gpt-4.1-mini')
    expect(flagSource(flag('AI_MODEL_LIGHT'))).toEqual({ source: 'derived', sourceNote: 'AI_MODEL_STANDARD' })
    expect(flagSource(flag('AI_MODEL_DEEP'))).toEqual({ source: 'env', sourceNote: null })
  })

  it.each([
    { AI_PROVIDER: 'openai', OPENAI_MODEL: 'legacy-standard', OPENAI_MODEL_PREMIUM: 'legacy-deep' },
    { AI_PROVIDER: 'openai', AI_MODEL_STANDARD: 'gpt-4.1-mini', OPENAI_MODEL_PREMIUM: 'legacy-deep' },
    { AI_PROVIDER: 'openai', AI_MODEL_STANDARD: 'gpt-4.1-mini', AI_MODEL_LIGHT: 'light-model' },
    { AI_PROVIDER: 'openrouter', OPENAI_MODEL: 'ignored', OPENAI_MODEL_PREMIUM: 'ignored', AI_MODEL_STANDARD: 'vendor/model' },
    { AI_PROVIDER: 'openai' },
  ])('Given models set as %o, should name a derivation that produces exactly the effective value', (env) => {
    for (const name of [...FLAG_ENVS, ...LEGACY_MODEL_ENVS]) delete process.env[name]
    Object.assign(process.env, env)

    for (const name of ['AI_MODEL_LIGHT', 'AI_MODEL_STANDARD', 'AI_MODEL_DEEP', 'AI_MODEL_READING', 'AI_MODEL_REPLY', 'AI_MODEL_VERIFY']) {
      const { source, sourceNote } = flagSource(flag(name))
      const effective = flag(name).effective()
      if (source === 'env') expect(effective).toBe(process.env[name])
      if (source === 'derived' && sourceNote === 'AI_MODEL_STANDARD') {
        expect(effective).toBe(flag('AI_MODEL_STANDARD').effective())
      }
      if (source === 'derived' && sourceNote === 'AI_MODEL_LIGHT') {
        expect(effective).toBe(flag('AI_MODEL_LIGHT').effective())
      }
      if (source === 'derived' && sourceNote !== 'AI_MODEL_STANDARD' && sourceNote !== 'AI_MODEL_LIGHT') {
        expect(effective).toBe(process.env[sourceNote ?? ''])
      }
      if (source === 'default') expect(effective).toBe(flag(name).default)
    }
  })
})
