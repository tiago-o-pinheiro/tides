import { describe, expect, it, vi } from 'vitest'
import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import type { UserPublic } from '../schemas/user.schema'
import { RecordTermsUseCase, type TermsRecord, type TermsStore } from './record-terms.use-case'

const NOW = new Date('2026-10-18T12:00:00.000Z')
const EARLIER = new Date('2026-09-01T12:00:00.000Z')
const OUTDATED = 'privacy:1.0|terms:1.0'
const SENT_BY_BUILD_1_2_0 = 'privacy:1.12|terms:1.7'
const BEFORE_1_12 = 'privacy:1.11|terms:1.6'
const PUBLISHED_1_13 = 'privacy:1.13|terms:1.7'

const setup = (record: TermsRecord | null, acceptedVersions?: readonly string[]) => {
  const terms: TermsStore = {
    read: vi.fn(async () => record),
    accept: vi.fn(async () => undefined),
    clearDecline: vi.fn(async () => undefined),
    decline: vi.fn(async () => undefined),
  }
  const user = { id: 'user-1' } as unknown as UserPublic
  const useCase = new RecordTermsUseCase({ terms, now: () => NOW, readUser: async () => user, acceptedVersions })
  return { terms, user, useCase }
}

const rejection = async (promise: Promise<unknown>): Promise<DomainError> => {
  try {
    await promise
  } catch (error) {
    return error as DomainError
  }
  throw new Error('expected a rejection')
}

describe('[RecordTermsUseCase] accepted', () => {
  it('Given the current version, should stamp it and answer the user', async () => {
    const { terms, user, useCase } = setup({ termsAcceptedVersion: OUTDATED, termsDeclinedAt: null })

    const answer = await useCase.execute('user-1', { decision: 'accepted', version: LEGAL_DOCUMENTS_VERSION })

    expect(terms.accept).toHaveBeenCalledWith('user-1', LEGAL_DOCUMENTS_VERSION, NOW)
    expect(answer).toBe(user)
  })

  it('Given an account on 1.12, should move it to the current version', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: SENT_BY_BUILD_1_2_0, termsDeclinedAt: null })

    await useCase.execute('user-1', { decision: 'accepted', version: LEGAL_DOCUMENTS_VERSION })

    expect(LEGAL_DOCUMENTS_VERSION).not.toBe(SENT_BY_BUILD_1_2_0)
    expect(terms.accept).toHaveBeenCalledWith('user-1', LEGAL_DOCUMENTS_VERSION, NOW)
  })

  it('Given a declined account, should accept and let the store clear the decline', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: null, termsDeclinedAt: EARLIER })

    await useCase.execute('user-1', { decision: 'accepted', version: LEGAL_DOCUMENTS_VERSION })

    expect(terms.accept).toHaveBeenCalledTimes(1)
  })

  it.each([OUTDATED, BEFORE_1_12, 'garbage', 'privacy:1.12', 'privacy:1.12|terms:1.7 ', 'PRIVACY:1.12|TERMS:1.7'])(
    'Given the version %j, should answer 422 and write nothing',
    async (version) => {
      const { terms, useCase } = setup({ termsAcceptedVersion: null, termsDeclinedAt: null })

      const error = await rejection(useCase.execute('user-1', { decision: 'accepted', version }))

      expect(error.statusCode).toBe(422)
      expect(terms.accept).not.toHaveBeenCalled()
    },
  )

  it('Given the current version already accepted, should write nothing', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION, termsDeclinedAt: null })

    await useCase.execute('user-1', { decision: 'accepted', version: LEGAL_DOCUMENTS_VERSION })

    expect(terms.accept).not.toHaveBeenCalled()
  })

  it('Given no such user, should answer 404', async () => {
    const { useCase } = setup(null)

    const error = await rejection(useCase.execute('user-1', { decision: 'accepted', version: LEGAL_DOCUMENTS_VERSION }))

    expect(error.statusCode).toBe(404)
  })
})

describe('[RecordTermsUseCase] accepted from a build that still announces 1.12', () => {
  it.each([
    ['an account still on 1.11', { termsAcceptedVersion: BEFORE_1_12, termsDeclinedAt: null }],
    ['an account that chose Not now', { termsAcceptedVersion: BEFORE_1_12, termsDeclinedAt: EARLIER }],
    ['an account with no version', { termsAcceptedVersion: null, termsDeclinedAt: null }],
  ] as const)('Given %s, should record 1.12 as accepted', async (_label, record) => {
    const { terms, user, useCase } = setup(record)

    const answer = await useCase.execute('user-1', { decision: 'accepted', version: SENT_BY_BUILD_1_2_0 })

    expect(terms.accept).toHaveBeenCalledWith('user-1', SENT_BY_BUILD_1_2_0, NOW)
    expect(answer).toBe(user)
  })

  it.each([
    ['1.12 already accepted', { termsAcceptedVersion: SENT_BY_BUILD_1_2_0, termsDeclinedAt: null }],
    ['the current version already accepted', { termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION, termsDeclinedAt: null }],
  ] as const)('Given %s, should write nothing', async (_label, record) => {
    const { terms, useCase } = setup(record)

    await useCase.execute('user-1', { decision: 'accepted', version: SENT_BY_BUILD_1_2_0 })

    expect(terms.accept).not.toHaveBeenCalled()
  })
})

describe('[RecordTermsUseCase] published as 1.14 / 1.8', () => {
  it('Given an account standing on 1.13, should record 1.14 when it accepts', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: PUBLISHED_1_13, termsDeclinedAt: null })

    await useCase.execute('user-1', { decision: 'accepted', version: 'privacy:1.14|terms:1.8' })

    expect(terms.accept).toHaveBeenCalledWith('user-1', 'privacy:1.14|terms:1.8', NOW)
  })

  it('Given an installed 1.13 build accepting while a decline is pending, should clear the decline and keep the standing version', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: PUBLISHED_1_13, termsDeclinedAt: EARLIER })

    await useCase.execute('user-1', { decision: 'accepted', version: PUBLISHED_1_13 })

    expect(terms.clearDecline).toHaveBeenCalledWith('user-1')
    expect(terms.accept).not.toHaveBeenCalled()
  })

  it('Given an installed 1.13 build accepting for a never-accepted account, should succeed and record 1.13', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: null, termsDeclinedAt: EARLIER })

    await useCase.execute('user-1', { decision: 'accepted', version: PUBLISHED_1_13 })

    expect(terms.accept).toHaveBeenCalledWith('user-1', PUBLISHED_1_13, NOW)
  })
})

describe('[RecordTermsUseCase] published as 1.15 / 1.8', () => {
  it('Given an account standing on 1.14, should record 1.15 when it accepts', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: 'privacy:1.14|terms:1.8', termsDeclinedAt: null })

    await useCase.execute('user-1', { decision: 'accepted', version: 'privacy:1.15|terms:1.8' })

    expect(terms.accept).toHaveBeenCalledWith('user-1', 'privacy:1.15|terms:1.8', NOW)
  })

  it('Given an installed 1.14 build accepting while a decline is pending, should clear the decline and keep the standing version', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: 'privacy:1.14|terms:1.8', termsDeclinedAt: EARLIER })

    await useCase.execute('user-1', { decision: 'accepted', version: 'privacy:1.14|terms:1.8' })

    expect(terms.clearDecline).toHaveBeenCalledWith('user-1')
    expect(terms.accept).not.toHaveBeenCalled()
  })
})

describe('[RecordTermsUseCase] an earlier version accepted while a decline is pending', () => {
  const ROTATED_CURRENT = 'privacy:1.14|terms:1.7'
  const ROTATED_PREVIOUS = 'privacy:1.13|terms:1.7'
  const rotatedList = [ROTATED_CURRENT, ROTATED_PREVIOUS, SENT_BY_BUILD_1_2_0]

  it('Given 1.13 standing and a decline, should clear the decline and keep 1.13', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: ROTATED_PREVIOUS, termsDeclinedAt: EARLIER }, rotatedList)

    await useCase.execute('user-1', { decision: 'accepted', version: SENT_BY_BUILD_1_2_0 })

    expect(terms.clearDecline).toHaveBeenCalledWith('user-1')
    expect(terms.accept).not.toHaveBeenCalled()
  })

  it('Given 1.13 standing and no decline, should write nothing at all', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: ROTATED_PREVIOUS, termsDeclinedAt: null }, rotatedList)

    await useCase.execute('user-1', { decision: 'accepted', version: SENT_BY_BUILD_1_2_0 })

    expect(terms.clearDecline).not.toHaveBeenCalled()
    expect(terms.accept).not.toHaveBeenCalled()
  })

  it('Given 1.12 standing and a decline, should clear the decline', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: SENT_BY_BUILD_1_2_0, termsDeclinedAt: EARLIER })

    await useCase.execute('user-1', { decision: 'accepted', version: SENT_BY_BUILD_1_2_0 })

    expect(terms.clearDecline).toHaveBeenCalledWith('user-1')
    expect(terms.accept).not.toHaveBeenCalled()
  })
})

describe('[RecordTermsUseCase] after the documents rotate twice', () => {
  const ROTATED_CURRENT = 'privacy:1.14|terms:1.7'
  const ROTATED_PREVIOUS = 'privacy:1.13|terms:1.7'
  const rotatedList = [ROTATED_CURRENT, ROTATED_PREVIOUS, SENT_BY_BUILD_1_2_0]

  it('Given a build that still sends 1.12, should record 1.12 instead of answering 422', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: null, termsDeclinedAt: null }, rotatedList)

    await useCase.execute('user-1', { decision: 'accepted', version: SENT_BY_BUILD_1_2_0 })

    expect(terms.accept).toHaveBeenCalledWith('user-1', SENT_BY_BUILD_1_2_0, NOW)
  })

  it.each([
    ['1.13 standing, 1.12 sent', ROTATED_PREVIOUS, SENT_BY_BUILD_1_2_0],
    ['1.14 standing, 1.12 sent', ROTATED_CURRENT, SENT_BY_BUILD_1_2_0],
    ['1.14 standing, 1.13 sent', ROTATED_CURRENT, ROTATED_PREVIOUS],
  ])('Given %s, should not downgrade the standing acceptance', async (_label, standing, sent) => {
    const { terms, useCase } = setup({ termsAcceptedVersion: standing, termsDeclinedAt: null }, rotatedList)

    await useCase.execute('user-1', { decision: 'accepted', version: sent })

    expect(terms.accept).not.toHaveBeenCalled()
  })

  it('Given 1.12 standing and 1.13 sent, should move forward to 1.13', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: SENT_BY_BUILD_1_2_0, termsDeclinedAt: null }, rotatedList)

    await useCase.execute('user-1', { decision: 'accepted', version: ROTATED_PREVIOUS })

    expect(terms.accept).toHaveBeenCalledWith('user-1', ROTATED_PREVIOUS, NOW)
  })

  it('Given a version outside the list, should answer 422', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: null, termsDeclinedAt: null }, rotatedList)

    const error = await rejection(useCase.execute('user-1', { decision: 'accepted', version: BEFORE_1_12 }))

    expect(error.statusCode).toBe(422)
    expect(terms.accept).not.toHaveBeenCalled()
  })
})

describe('[RecordTermsUseCase] declined', () => {
  it('Given an account that has not accepted the current version, should set the decline', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: OUTDATED, termsDeclinedAt: null })

    await useCase.execute('user-1', { decision: 'declined', version: LEGAL_DOCUMENTS_VERSION })

    expect(terms.decline).toHaveBeenCalledWith('user-1', NOW)
  })

  it('Given an account on 1.12 choosing Not now on the current version, should set the decline', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: SENT_BY_BUILD_1_2_0, termsDeclinedAt: null })

    await useCase.execute('user-1', { decision: 'declined', version: LEGAL_DOCUMENTS_VERSION })

    expect(terms.decline).toHaveBeenCalledWith('user-1', NOW)
  })

  it('Given a decline already recorded, should keep the first one', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: null, termsDeclinedAt: EARLIER })

    await useCase.execute('user-1', { decision: 'declined', version: LEGAL_DOCUMENTS_VERSION })

    expect(terms.decline).not.toHaveBeenCalled()
  })

  it('Given the current version accepted, should write nothing', async () => {
    const { terms, useCase } = setup({ termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION, termsDeclinedAt: null })

    await useCase.execute('user-1', { decision: 'declined', version: LEGAL_DOCUMENTS_VERSION })

    expect(terms.decline).not.toHaveBeenCalled()
  })
})
