import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AWARENESS_CONSENT_VERSIONS } from '@tides/models'

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  userUpdate: vi.fn((args: unknown) => ({ user: args })),
  userUpdateMany: vi.fn((args: unknown) => ({ userMany: args })),
  stateUpsert: vi.fn((args: unknown) => ({ state: args })),
  transaction: vi.fn(async (ops: unknown[]) => ops),
}))

vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    user: { findUnique: mocks.findUnique, update: mocks.userUpdate, updateMany: mocks.userUpdateMany },
    awarenessState: { upsert: mocks.stateUpsert },
    $transaction: mocks.transaction,
  },
}))

const { PrismaAwarenessConsentRepository } = await import('./awareness-consent.repository')

const NOW = new Date('2026-10-18T12:00:00.000Z')

const row = (overrides: Record<string, unknown> = {}) => ({
  awarenessConsentGrantedAt: new Date('2026-10-01T00:00:00.000Z'),
  awarenessConsentVersion: AWARENESS_CONSENT_VERSIONS.en.version,
  awarenessConsentLocale: 'en',
  awarenessConsentWithdrawnAt: null,
  birthDate: null,
  ...overrides,
})

beforeEach(() => {
  mocks.findUnique.mockReset()
  mocks.userUpdate.mockClear()
  mocks.userUpdateMany.mockClear()
  mocks.stateUpsert.mockClear()
  mocks.transaction.mockClear()
})

describe('[PrismaAwarenessConsentRepository]', () => {
  it('Given a granted current record, should be effective', async () => {
    mocks.findUnique.mockResolvedValue(row())

    expect(await new PrismaAwarenessConsentRepository().isEffective('user-1', NOW)).toBe(true)
  })

  it('Given no such user, should not be effective and read null', async () => {
    mocks.findUnique.mockResolvedValue(null)

    const repository = new PrismaAwarenessConsentRepository()
    expect(await repository.isEffective('user-1', NOW)).toBe(false)
    expect(await repository.read('user-1')).toBeNull()
  })

  it('Given a granted record on any stored version, should be effective', async () => {
    mocks.findUnique.mockResolvedValue(row({ awarenessConsentVersion: 'awareness-consent:0' }))

    expect(await new PrismaAwarenessConsentRepository().isEffective('user-1', NOW)).toBe(true)
  })

  it('Given a grant, should write the consent columns and create the state row in one transaction', async () => {
    await new PrismaAwarenessConsentRepository().grant('user-1', { version: 'awareness-consent:1', locale: 'es' }, NOW)

    expect(mocks.userUpdate).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: {
        awarenessConsentGrantedAt: NOW,
        awarenessConsentVersion: 'awareness-consent:1',
        awarenessConsentLocale: 'es',
        awarenessConsentWithdrawnAt: null,
      },
    })
    expect(mocks.userUpdateMany).toHaveBeenCalledWith({
      where: { id: 'user-1', awarenessIntroShownAt: null },
      data: { awarenessIntroShownAt: NOW },
    })
    expect(mocks.stateUpsert).toHaveBeenCalledWith({ where: { userId: 'user-1' }, create: { userId: 'user-1' }, update: {} })
    expect(mocks.transaction).toHaveBeenCalledTimes(1)
  })

  it('Given a withdrawal, should write only withdrawnAt and keep the grant fields', async () => {
    await new PrismaAwarenessConsentRepository().withdraw('user-1', NOW)

    expect(mocks.userUpdate).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { awarenessConsentWithdrawnAt: NOW },
    })
    expect(mocks.stateUpsert).not.toHaveBeenCalled()
  })

  it('Given the intro shown, should set the instant only where it is still null', async () => {
    await new PrismaAwarenessConsentRepository().markIntroShown('user-1', NOW)

    expect(mocks.userUpdateMany).toHaveBeenCalledWith({
      where: { id: 'user-1', awarenessIntroShownAt: null },
      data: { awarenessIntroShownAt: NOW },
    })
    expect(mocks.userUpdate).not.toHaveBeenCalled()
  })
})
