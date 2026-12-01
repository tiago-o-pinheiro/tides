import { describe, expect, it } from 'vitest'
import { environmentOf, featureOffLine } from './environment'

describe('[api environment]', () => {
  it('Given a loopback or .local API, should call it local', () => {
    expect(environmentOf('http://localhost:8472')).toBe('local')
    expect(environmentOf('http://127.0.0.1:8472')).toBe('local')
    expect(environmentOf('http://tides.local')).toBe('local')
  })

  it('Given a hosted API or an unreadable URL, should call it production', () => {
    expect(environmentOf('https://tides-server.up.railway.app')).toBe('production')
    expect(environmentOf('not a url')).toBe('production')
  })

  it('Given each environment, should name where a feature is off', () => {
    expect(featureOffLine('production')).toBe('Off in production')
    expect(featureOffLine('local')).toBe('Off on the local server')
  })
})
