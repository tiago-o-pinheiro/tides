import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import { runningWith, sourceText } from './flag-text'

const flag = (overrides: Partial<Models.AdminFlag> = {}): Models.AdminFlag => ({
  key: 'awarenessEnabled',
  env: 'AWARENESS_ENABLED',
  type: 'boolean',
  default: false,
  effective: true,
  source: 'env',
  class: 'editable',
  meaning: 'Serves the awareness layer and its consent to the app.',
  lockedReason: null,
  ...overrides,
})

describe('[flag text]', () => {
  it('Given a boolean, should read it as on or off', () => {
    expect(runningWith(true)).toEqual({ kind: 'on' })
    expect(runningWith(false)).toEqual({ kind: 'off' })
  })

  it('Given no value or a blank one, should read it as not set', () => {
    expect(runningWith(null)).toEqual({ kind: 'unset' })
    expect(runningWith('  ')).toEqual({ kind: 'unset' })
  })

  it('Given a string, should show it as written', () => {
    expect(runningWith('gpt-4.1-mini')).toEqual({ kind: 'text', text: 'gpt-4.1-mini' })
  })

  it('Given each plain source, should name where the value comes from', () => {
    expect(sourceText(flag({ source: 'env' }))).toBe('Env')
    expect(sourceText(flag({ source: 'default' }))).toBe('Code default')
    expect(sourceText(flag({ source: 'constant' }))).toBe('Code constant')
  })

  it('Given a boolean derived from another setting, should say which one forced it', () => {
    const paywall = flag({ source: 'derived', effective: false, sourceNote: 'TIDES_PLUS_FREE_WHILE_SMALL' })
    expect(sourceText(paywall)).toBe('Forced off by TIDES_PLUS_FREE_WHILE_SMALL')
  })

  it('Given a string derived from another setting, should say it inherits from it', () => {
    const light = flag({ type: 'string', source: 'derived', effective: 'gpt-4.1-mini', sourceNote: 'AI_MODEL_STANDARD' })
    expect(sourceText(light)).toBe('Inherited from AI_MODEL_STANDARD')
  })

  it('Given a derived value with no named source, should still say it is derived', () => {
    expect(sourceText(flag({ source: 'derived' }))).toBe('Derived from other settings')
  })
})
