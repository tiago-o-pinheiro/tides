import { describe, expect, it } from 'vitest'
import { isTransactionConflict } from './is-transaction-conflict'

describe('[isTransactionConflict]', () => {
  it.each([
    [{ code: 'P2034' }],
    [{ code: 'P2002' }],
    [{ code: '23505' }],
    [{ code: '40P01' }],
    [{ code: 'P2010', meta: { code: '40001' } }],
    [{ cause: { code: '40P01' } }],
    [new Error('deadlock detected')],
  ])('Given %j, should report a conflict', (err) => {
    expect(isTransactionConflict(err)).toBe(true)
  })

  it.each([[{ code: 'P2025' }], [new Error('boom')], [null], ['40P01x']])(
    'Given %j, should not report a conflict',
    (err) => {
      expect(isTransactionConflict(err)).toBe(false)
    },
  )
})
