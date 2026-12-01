import { describe, expect, it } from 'vitest'
import { navigateTo, popStep, pushStep, resetTo, type EmailStep } from './email-step'

const SIGN_IN: EmailStep = { name: 'signIn' }
const CREATE: EmailStep = { name: 'create' }
const CONFIRM: EmailStep = { name: 'confirm', email: 'a@b.co' }

describe('email-step', () => {
  it('Given a stack, should push a step on top', () => {
    expect(pushStep([SIGN_IN], CREATE)).toEqual([SIGN_IN, CREATE])
  })

  it('Given two steps, should pop the top one', () => {
    expect(popStep([SIGN_IN, CREATE])).toEqual([SIGN_IN])
  })

  it('Given a single step, should keep it when popping', () => {
    expect(popStep([SIGN_IN])).toEqual([SIGN_IN])
  })

  it('Given a new stack, should replace the whole list', () => {
    expect(resetTo([{ name: 'signIn', justReset: true }])).toEqual([
      { name: 'signIn', justReset: true },
    ])
  })

  it('Given an empty stack, should reset to sign-in', () => {
    expect(resetTo([])).toEqual([SIGN_IN])
  })

  it('Given a step already in the stack, should return to it with the new params', () => {
    const code: EmailStep = { name: 'recoverCode', email: 'a@b.co' }
    const reset: EmailStep = { name: 'reset', email: 'a@b.co', code: '123456' }
    const rejected: EmailStep = { name: 'recoverCode', email: 'a@b.co', rejectedAt: 7 }
    expect(navigateTo([SIGN_IN, code, reset], rejected)).toEqual([SIGN_IN, rejected])
  })

  it('Given a step not in the stack, should push it', () => {
    expect(navigateTo([SIGN_IN, CREATE], CONFIRM)).toEqual([SIGN_IN, CREATE, CONFIRM])
  })
})
