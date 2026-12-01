import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import { exportPKCS8, generateKeyPair, type CryptoKey } from 'jose'
import {
  APPLE_REVOCATION_DISABLED_LOG,
  logAppleRevocationStatus,
  missingAppleRevocationEnv,
} from './apple-revocation-boot-check'

const originalEnv = { ...process.env }

const errorMock = vi.fn()
const log = { error: errorMock } as unknown as FastifyBaseLogger

const keyPair = await generateKeyPair('ES256', { extractable: true })
const pkcs8 = await exportPKCS8(keyPair.privateKey as CryptoKey)

const configureRevocation = () => {
  process.env.APPLE_TEAM_ID = 'TEAM123456'
  process.env.APPLE_KEY_ID = 'KEY1234567'
  process.env.APPLE_PRIVATE_KEY = pkcs8
}

describe('[logAppleRevocationStatus]', () => {
  beforeEach(() => {
    errorMock.mockReset()
    delete process.env.APPLE_TEAM_ID
    delete process.env.APPLE_KEY_ID
    delete process.env.APPLE_PRIVATE_KEY
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('Given production with revocation unconfigured, should log an error naming the missing variables', () => {
    process.env.NODE_ENV = 'production'

    logAppleRevocationStatus(log)

    expect(errorMock).toHaveBeenCalledTimes(1)
    const [context, message] = errorMock.mock.calls[0] as [{ missing: string[] }, string]
    expect(message).toBe(APPLE_REVOCATION_DISABLED_LOG)
    expect(context.missing).toEqual(['APPLE_TEAM_ID', 'APPLE_KEY_ID', 'APPLE_PRIVATE_KEY'])
  })

  it('Given development with revocation unconfigured, should stay silent', () => {
    process.env.NODE_ENV = 'development'

    logAppleRevocationStatus(log)

    expect(errorMock).not.toHaveBeenCalled()
  })

  it('Given production with revocation configured, should stay silent', () => {
    process.env.NODE_ENV = 'production'
    configureRevocation()

    logAppleRevocationStatus(log)

    expect(errorMock).not.toHaveBeenCalled()
  })

  it('Given only the private key missing, should name just that one', () => {
    process.env.NODE_ENV = 'production'
    configureRevocation()
    delete process.env.APPLE_PRIVATE_KEY

    logAppleRevocationStatus(log)

    const [context] = errorMock.mock.calls[0] as [{ missing: string[] }]
    expect(context.missing).toEqual(['APPLE_PRIVATE_KEY'])
  })

  it('Given every credential set, should report nothing missing', () => {
    configureRevocation()

    expect(missingAppleRevocationEnv()).toEqual([])
  })
})
