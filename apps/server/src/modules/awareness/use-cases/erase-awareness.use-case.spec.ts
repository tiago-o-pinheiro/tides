import { describe, expect, it } from 'vitest'
import { FakeAwarenessRetention, FakeAwarenessConsents, NOW } from '../awareness.fixtures'
import { EraseAwarenessUseCase } from './erase-awareness.use-case'

const setup = (overrides: { on?: boolean; featureEnabled?: boolean } = {}) => {
  const retention = new FakeAwarenessRetention()
  const consents = new FakeAwarenessConsents({ standing: overrides.on === false ? 'withdrawn' : 'granted' })
  const useCase = new EraseAwarenessUseCase({
    retention,
    consents,
    featureEnabled: () => overrides.featureEnabled ?? true,
    now: () => NOW,
  })
  return { retention, consents, useCase }
}

describe('[EraseAwarenessUseCase]', () => {
  it('Given a user, should erase that user and no one else', async () => {
    const { retention, useCase } = setup()

    await useCase.execute('user-1')

    expect(retention.erased).toEqual(['user-1'])
  })

  it('Given consent granted, should answer the empty view as enabled', async () => {
    const { useCase } = setup()

    expect(await useCase.execute('user-1')).toEqual({
      impressions: [],
      setAside: [],
      echoes: null,
      enabled: true,
      consent: 'granted',
      offerable: true,
    })
  })

  it('Given consent withdrawn, should still erase and answer the empty view as disabled', async () => {
    const { retention, useCase } = setup({ on: false })

    expect(await useCase.execute('user-1')).toEqual({
      impressions: [],
      setAside: [],
      echoes: null,
      enabled: false,
      consent: 'withdrawn',
      offerable: true,
    })
    expect(retention.erased).toEqual(['user-1'])
  })

  it('Given the server flag off, should still erase and answer disabled', async () => {
    const { retention, useCase } = setup({ featureEnabled: false })

    expect((await useCase.execute('user-1')).enabled).toBe(false)
    expect(retention.erased).toEqual(['user-1'])
  })

  it('Given the consent record, should leave it untouched', async () => {
    const { consents, useCase } = setup({ on: false })
    const before = consents.record

    await useCase.execute('user-1')

    expect(consents.record).toBe(before)
    expect(consents.grants).toEqual([])
    expect(consents.withdrawals).toEqual([])
  })

  it('Given it is run twice, should be idempotent', async () => {
    const { useCase } = setup()

    const first = await useCase.execute('user-1')
    const second = await useCase.execute('user-1')

    expect(second).toEqual(first)
  })

  it('Given a failing erase, should reject and not answer a view', async () => {
    const { retention, useCase } = setup()
    retention.eraseAll = async () => {
      throw new Error('db down')
    }

    await expect(useCase.execute('user-1')).rejects.toThrow('db down')
  })
})
