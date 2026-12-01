import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  closeVoiceAdmissions,
  drainVoiceSettlements,
  pendingVoiceSettlements,
  reopenVoiceAdmissions,
  trackVoiceSettlement,
  voiceAdmissionsClosed,
} from './pending-settlements'

describe('[pending voice settlements]', () => {
  afterEach(async () => {
    reopenVoiceAdmissions()
    await drainVoiceSettlements()
  })

  it('Given a normal start, should leave admissions open', () => {
    expect(voiceAdmissionsClosed()).toBe(false)
  })

  it('Given a shutdown, should close admissions and stay closed until reopened', () => {
    closeVoiceAdmissions()
    expect(voiceAdmissionsClosed()).toBe(true)
    reopenVoiceAdmissions()
    expect(voiceAdmissionsClosed()).toBe(false)
  })

  it('Given a running settlement, should count it until it finishes', async () => {
    let finish: () => void = () => {}
    trackVoiceSettlement(new Promise<void>((resolve) => (finish = resolve)))
    expect(pendingVoiceSettlements()).toBe(1)

    finish()
    await drainVoiceSettlements()
    expect(pendingVoiceSettlements()).toBe(0)
  })

  it('Given a shutdown, should wait for every pending settlement, including ones started while waiting', async () => {
    const order: string[] = []
    let finishFirst: () => void = () => {}
    trackVoiceSettlement(new Promise<void>((resolve) => (finishFirst = () => { order.push('first'); resolve() })))
    const draining = drainVoiceSettlements().then(() => order.push('drained'))
    await Promise.resolve()
    expect(order).toEqual([])

    let finishSecond: () => void = () => {}
    trackVoiceSettlement(new Promise<void>((resolve) => (finishSecond = () => { order.push('second'); resolve() })))
    finishFirst()
    await vi.waitFor(() => expect(order).toContain('first'))
    expect(order).not.toContain('drained')
    finishSecond()
    await draining

    expect(order).toEqual(['first', 'second', 'drained'])
  })

  it('Given a settlement that rejects, should not raise an unhandled rejection and should still leave the set', async () => {
    const unhandled = vi.fn()
    process.once('unhandledRejection', unhandled)
    trackVoiceSettlement(Promise.reject(new Error('db down')))
    await drainVoiceSettlements()
    await new Promise((resolve) => setTimeout(resolve, 10))

    expect(unhandled).not.toHaveBeenCalled()
    expect(pendingVoiceSettlements()).toBe(0)
    process.removeListener('unhandledRejection', unhandled)
  })
})
