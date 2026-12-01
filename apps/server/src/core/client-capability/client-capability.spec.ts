import { describe, expect, it } from 'vitest'
import Fastify from 'fastify'
import { CAPABILITY_HEADER_MAX_LENGTH } from '@tides/models'
import {
  clientAppVersionAtLeast,
  clientSupports,
  parseClientCapabilities,
  registerClientCapabilities,
} from './client-capability'

const featuresHeader = (value: string | string[]) => ({ 'x-tides-features': value })

describe('[parseClientCapabilities]', () => {
  it('Given no capability header, should be undeclared with no features', () => {
    const parsed = parseClientCapabilities({})

    expect(parsed.declared).toBe(false)
    expect(parsed.features.size).toBe(0)
  })

  it('Given only platform and version headers, should stay undeclared', () => {
    const parsed = parseClientCapabilities({
      'x-tides-platform': 'ios',
      'x-tides-app-version': '1.2.0',
    })

    expect(parsed.declared).toBe(false)
  })

  it('Given an empty features header, should be declared with no features', () => {
    const parsed = parseClientCapabilities(featuresHeader(''))

    expect(parsed.declared).toBe(true)
    expect(parsed.features.size).toBe(0)
  })

  it('Given a list with whitespace, should keep each known name', () => {
    const parsed = parseClientCapabilities(featuresHeader(' astrology , dreams,essays '))

    expect([...parsed.features].sort()).toEqual(['astrology', 'dreams', 'essays'])
  })

  it('Given unknown and malformed tokens, should ignore them and keep the valid names', () => {
    const parsed = parseClientCapabilities(featuresHeader(',,Astrology,;;,dreams,not-a-feature,'))

    expect(parsed.declared).toBe(true)
    expect([...parsed.features]).toEqual(['dreams'])
  })

  it('Given a repeated header delivered as an array, should read all of its values', () => {
    const parsed = parseClientCapabilities(featuresHeader(['dreams', 'astrology']))

    expect([...parsed.features].sort()).toEqual(['astrology', 'dreams'])
  })

  it('Given an oversized header, should cut it at the bound and drop the token it cut through', () => {
    const padding = 'x,'.repeat(CAPABILITY_HEADER_MAX_LENGTH)
    const parsed = parseClientCapabilities(featuresHeader(`dreams,${padding}astrology`))

    expect(parsed.declared).toBe(true)
    expect([...parsed.features]).toEqual(['dreams'])
  })

  it('Given an oversized header that ends mid-name, should not read the partial name as a feature', () => {
    const filler = `${'x'.repeat(CAPABILITY_HEADER_MAX_LENGTH - 10)},`
    const raw = `${filler}astrology,dreams`
    const cutAt = raw.slice(0, CAPABILITY_HEADER_MAX_LENGTH)
    expect(cutAt.endsWith('astrology')).toBe(true)

    const parsed = parseClientCapabilities(featuresHeader(raw))

    expect(parsed.features.has('astrology')).toBe(false)
  })

  it('Given platform and version, should carry them bounded and trimmed', () => {
    const parsed = parseClientCapabilities({
      ...featuresHeader('astrology'),
      'x-tides-platform': ' ios ',
      'x-tides-app-version': 'v'.repeat(CAPABILITY_HEADER_MAX_LENGTH * 2),
    })

    expect(parsed.platform).toBe('ios')
    expect(parsed.appVersion).toHaveLength(CAPABILITY_HEADER_MAX_LENGTH)
  })
})

describe('[clientSupports]', () => {
  it('Given a request the hook never ran for, should support everything (today)', () => {
    expect(clientSupports({}, 'astrology')).toBe(true)
  })

  it('Given an undeclared client, should support astrology', () => {
    expect(clientSupports({ clientCapabilities: parseClientCapabilities({}) }, 'astrology')).toBe(true)
  })

  it('Given a client declaring astrology, should support it', () => {
    const clientCapabilities = parseClientCapabilities(featuresHeader('astrology,dreams'))

    expect(clientSupports({ clientCapabilities }, 'astrology')).toBe(true)
  })

  it('Given a client declaring features without astrology, should not support it', () => {
    const clientCapabilities = parseClientCapabilities(featuresHeader('dreams,essays,appleHealth'))

    expect(clientSupports({ clientCapabilities }, 'astrology')).toBe(false)
  })

  it('Given a client declaring an empty list, should not support astrology', () => {
    const clientCapabilities = parseClientCapabilities(featuresHeader(''))

    expect(clientSupports({ clientCapabilities }, 'astrology')).toBe(false)
  })
})

describe('[clientAppVersionAtLeast]', () => {
  const declaring = (appVersion?: string) => ({
    clientCapabilities: parseClientCapabilities({
      ...featuresHeader('dreams'),
      'x-tides-platform': 'android',
      ...(appVersion === undefined ? {} : { 'x-tides-app-version': appVersion }),
    }),
  })

  it('Given a request the hook never ran for, should not be at least any version', () => {
    expect(clientAppVersionAtLeast({}, '1.3.0')).toBe(false)
  })

  it('Given an undeclared client that still sends a version, should not be at least it', () => {
    const clientCapabilities = parseClientCapabilities({ 'x-tides-app-version': '9.0.0' })

    expect(clientAppVersionAtLeast({ clientCapabilities }, '1.3.0')).toBe(false)
  })

  it('Given a declared client without a version, should not be at least any version', () => {
    expect(clientAppVersionAtLeast(declaring(), '1.3.0')).toBe(false)
  })

  it.each([
    ['1.3.0', true],
    ['1.3', true],
    ['1.3.1', true],
    ['1.10.0', true],
    ['2.0.0', true],
    ['1.2.9', false],
    ['1.2.0', false],
    ['1.0.0', false],
    ['unknown', false],
  ])('Given app version %s against 1.3.0, should answer %s', (appVersion, expected) => {
    expect(clientAppVersionAtLeast(declaring(appVersion), '1.3.0')).toBe(expected)
  })
})

describe('[registerClientCapabilities]', () => {
  const buildApp = async () => {
    const app = Fastify()
    registerClientCapabilities(app)
    app.get('/probe', async (request) => ({ astrology: clientSupports(request, 'astrology') }))
    await app.ready()
    return app
  }

  it.each([
    [undefined, true],
    ['astrology,dreams', true],
    ['dreams,essays,appleHealth', false],
    ['', false],
  ])('Given the features header %j, should answer astrology=%s', async (header, expected) => {
    const app = await buildApp()

    const response = await app.inject({
      method: 'GET',
      url: '/probe',
      ...(header === undefined ? {} : { headers: { 'x-tides-features': header } }),
    })

    expect(response.json()).toEqual({ astrology: expected })
    await app.close()
  })
})
