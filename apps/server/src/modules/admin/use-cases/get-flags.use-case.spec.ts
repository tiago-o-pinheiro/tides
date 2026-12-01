import { afterEach, describe, expect, it } from 'vitest'
import { GetFlagsUseCase } from './get-flags.use-case'

const SECRETS = {
  OPENAI_API_KEY: 'sk-test-openai-never-leaves',
  OPENROUTER_API_KEY: 'sk-test-openrouter-never-leaves',
  JWT_SECRET: 'jwt-test-never-leaves',
  EMAIL_AUTH_CODE_PEPPER: 'pepper-test-never-leaves',
  DATABASE_URL: 'postgresql://never:leaves@localhost/db',
}
const TOUCHED = [...Object.keys(SECRETS), 'AI_PROVIDER', 'AI_MODEL_STANDARD', 'TIDES_PLUS_FREE_WHILE_SMALL']
const saved = new Map(TOUCHED.map((env) => [env, process.env[env]]))

afterEach(() => {
  for (const [env, value] of saved) {
    if (value === undefined) delete process.env[env]
    else process.env[env] = value
  }
})

describe('[GetFlagsUseCase]', () => {
  it('Given secrets in the environment, should return the flags without any of their values', () => {
    Object.assign(process.env, SECRETS)
    process.env.AI_PROVIDER = 'openrouter'
    process.env.AI_MODEL_STANDARD = 'vendor/model'

    const serialized = JSON.stringify(new GetFlagsUseCase().execute(new Date('2026-10-19T16:00:00.000Z')))

    for (const secret of Object.values(SECRETS)) expect(serialized).not.toContain(secret)
    expect(serialized).toContain('"effective":"openrouter"')
    expect(serialized).toContain('"effective":"vendor/model"')
  })

  it('Given an environment value, should name env as the source and report the derived effective value', () => {
    process.env.TIDES_PLUS_FREE_WHILE_SMALL = 'true'

    const result = new GetFlagsUseCase().execute(new Date('2026-10-19T16:00:00.000Z'))

    expect(result.asOf).toBe('2026-10-19T16:00:00.000Z')
    const byEnv = Object.fromEntries(result.flags.map((flag) => [flag.env, flag]))
    expect(byEnv.TIDES_PLUS_FREE_WHILE_SMALL).toMatchObject({ source: 'env', effective: true, class: 'guarded' })
    expect(byEnv.TIDES_PLUS_PAYWALL_ENABLED).toMatchObject({
      effective: false,
      source: 'derived',
      sourceNote: 'TIDES_PLUS_FREE_WHILE_SMALL',
    })
    expect(byEnv.TIDES_PLUS_FREE_WHILE_SMALL).not.toHaveProperty('sourceNote')
  })
})
