import { describe, expect, it } from 'vitest'
import { AWARENESS_CONSENT_VERSIONS } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import { FakeAwarenessConsents, FakeAwarenessRetention, NOW, type FakeConsentSetup } from '../awareness.fixtures'
import { RecordAwarenessConsentUseCase } from './record-awareness-consent.use-case'

const CURRENT_EN = { decision: 'granted', locale: 'en', version: AWARENESS_CONSENT_VERSIONS.en.version } as const

const setup = (consent: FakeConsentSetup = { standing: 'never-chosen' }, featureEnabled = true) => {
  const consents = new FakeAwarenessConsents(consent)
  const retention = new FakeAwarenessRetention()
  const useCase = new RecordAwarenessConsentUseCase({
    consents,
    retention,
    featureEnabled: () => featureEnabled,
    now: () => NOW,
  })
  return { consents, retention, useCase }
}

const rejection = async (promise: Promise<unknown>): Promise<DomainError> => {
  try {
    await promise
  } catch (error) {
    return error as DomainError
  }
  throw new Error('expected a rejection')
}

describe('[RecordAwarenessConsentUseCase] grant', () => {
  it('Given the current version, should record the grant and answer an enabled view', async () => {
    const { consents, useCase } = setup()

    const view = await useCase.execute('user-1', CURRENT_EN)

    expect(consents.grants).toEqual([{ grant: { version: CURRENT_EN.version, locale: 'en' }, at: NOW }])
    expect(view).toMatchObject({ enabled: true, consent: 'granted', offerable: true })
  })

  it('Given any non-empty version label, should record the grant as given', async () => {
    const { consents, useCase } = setup()

    await useCase.execute('user-1', { ...CURRENT_EN, version: 'awareness-consent:0' })

    expect(consents.grants).toEqual([{ grant: { version: 'awareness-consent:0', locale: 'en' }, at: NOW }])
    expect(consents.record.standing).toBe('granted')
  })

  it('Given a grant while the intro was never shown, should set the shown record', async () => {
    const { consents, useCase } = setup()

    await useCase.execute('user-1', CURRENT_EN)

    expect(consents.introShownAt).toEqual(NOW)
  })

  it('Given an account under 16, should answer 422 and write nothing', async () => {
    const { consents, useCase } = setup({ standing: 'never-chosen', birthDate: new Date('2012-06-01T00:00:00.000Z') })

    const error = await rejection(useCase.execute('user-1', CURRENT_EN))

    expect(error.statusCode).toBe(422)
    expect(consents.grants).toEqual([])
  })

  it('Given Terms accepted as 1.12 and a later version not answered yet, should record the grant', async () => {
    const { consents, useCase } = setup({ standing: 'never-chosen', termsAcceptedVersion: 'privacy:1.12|terms:1.7' })

    const view = await useCase.execute('user-1', CURRENT_EN)

    expect(consents.grants).toEqual([{ grant: { version: CURRENT_EN.version, locale: 'en' }, at: NOW }])
    expect(view).toMatchObject({ enabled: true, consent: 'granted', offerable: true })
  })

  it.each([null, 'privacy:1.11|terms:1.6'])(
    'Given Terms accepted as %s, should answer 422 and write nothing',
    async (termsAcceptedVersion) => {
      const { consents, useCase } = setup({ standing: 'never-chosen', termsAcceptedVersion })

      const error = await rejection(useCase.execute('user-1', CURRENT_EN))

      expect(error.statusCode).toBe(422)
      expect(consents.grants).toEqual([])
    },
  )

  it('Given the same grant while already granted, should write nothing', async () => {
    const { consents, useCase } = setup({ standing: 'granted' })
    const before = consents.record

    const view = await useCase.execute('user-1', CURRENT_EN)

    expect(consents.grants).toEqual([])
    expect(consents.record).toBe(before)
    expect(view.enabled).toBe(true)
  })

  it('Given a grant after a withdrawal, should record it and clear the withdrawal', async () => {
    const { consents, useCase } = setup({ standing: 'withdrawn' })

    await useCase.execute('user-1', CURRENT_EN)

    expect(consents.grants).toHaveLength(1)
    expect(consents.record).toMatchObject({ standing: 'granted', withdrawnAt: null })
  })

  it('Given a stored grant in another locale, should record the new locale', async () => {
    const { consents, useCase } = setup({ standing: 'granted', locale: 'es', version: AWARENESS_CONSENT_VERSIONS.es.version })

    await useCase.execute('user-1', CURRENT_EN)

    expect(consents.grants).toHaveLength(1)
  })
})

describe('[RecordAwarenessConsentUseCase] withdraw', () => {
  const WITHDRAW = { decision: 'withdrawn', locale: 'en', version: 'whatever-was-shown' } as const

  it('Given a granted account, should set withdrawnAt, keep the grant fields and answer disabled', async () => {
    const { consents, useCase } = setup({ standing: 'granted' })
    const { grantedAt, version, locale } = consents.record

    const view = await useCase.execute('user-1', WITHDRAW)

    expect(consents.withdrawals).toEqual([NOW])
    expect(consents.record).toMatchObject({ standing: 'withdrawn', withdrawnAt: NOW, grantedAt, version, locale })
    expect(view).toMatchObject({ enabled: false, consent: 'withdrawn' })
  })

  it('Given a granted account, should erase the awareness rows in the same request', async () => {
    const { retention, useCase } = setup({ standing: 'granted' })

    await useCase.execute('user-1', WITHDRAW)

    expect(retention.erased).toEqual(['user-1'])
  })

  it('Given a granted account and the flag off, should still withdraw and erase', async () => {
    const { consents, retention, useCase } = setup({ standing: 'granted' }, false)

    await useCase.execute('user-1', WITHDRAW)

    expect(consents.withdrawals).toEqual([NOW])
    expect(retention.erased).toEqual(['user-1'])
  })

  it('Given a grant after a withdrawal, should leave nothing erased by the grant', async () => {
    const { consents, retention, useCase } = setup({ standing: 'withdrawn' })

    await useCase.execute('user-1', CURRENT_EN)

    expect(retention.erased).toEqual([])
    expect(consents.record.standing).toBe('granted')
  })

  it.each(['withdrawn', 'never-chosen'] as const)('Given a %s account, should write nothing', async (standing) => {
    const { consents, retention, useCase } = setup({ standing })

    await useCase.execute('user-1', WITHDRAW)

    expect(consents.withdrawals).toEqual([])
    expect(consents.grants).toEqual([])
    expect(retention.erased).toEqual([])
  })
})

describe('[RecordAwarenessConsentUseCase] shown', () => {
  const SHOWN = { decision: 'shown', locale: 'en', version: 'x' } as const

  it('Given a never-chosen account, should set only the shown record', async () => {
    const { consents, retention, useCase } = setup({ standing: 'never-chosen' })

    const view = await useCase.execute('user-1', SHOWN)

    expect(consents.introShownAt).toEqual(NOW)
    expect(consents.grants).toEqual([])
    expect(consents.withdrawals).toEqual([])
    expect(retention.erased).toEqual([])
    expect(consents.record.standing).toBe('never-chosen')
    expect(view.consent).toBe('never-chosen')
  })

  it('Given the intro already shown, should keep the first instant', async () => {
    const first = new Date('2026-10-01T00:00:00.000Z')
    const { consents, useCase } = setup({ standing: 'never-chosen', introShownAt: first })

    await useCase.execute('user-1', SHOWN)

    expect(consents.introShownAt).toEqual(first)
  })
})

describe('[RecordAwarenessConsentUseCase] flag off', () => {
  it.each([CURRENT_EN, { decision: 'shown', locale: 'en', version: 'x' } as const])(
    'Given the server flag off and %j, should write nothing and answer a view nobody can act on',
    async (input) => {
      const { consents, useCase } = setup({ standing: 'never-chosen' }, false)

      const view = await useCase.execute('user-1', input)

      expect(consents.grants).toEqual([])
      expect(consents.introShownAt).toBeNull()
      expect(view).toMatchObject({ enabled: false, offerable: false })
    },
  )
})
