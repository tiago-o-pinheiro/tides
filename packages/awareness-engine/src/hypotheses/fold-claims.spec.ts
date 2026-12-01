import { describe, expect, it } from 'vitest'
import { claim } from './fixtures'
import { foldClaims } from './fold-claims'

const KEY = 'shift:mood.weight:higher'

describe('[foldClaims]', () => {
  it('Given a single confirm, should return confirm with its time and id', () => {
    expect(foldClaims([claim({ id: 'c1', verdict: 'confirm' })], KEY)).toEqual({
      verdict: 'confirm',
      at: '2026-10-05T12:00:00.000Z',
      claimId: 'c1',
    })
  })

  it('Given a confirm then an undo, should return none', () => {
    const claims = [claim({ id: 'c1' }), claim({ id: 'c2', verdict: 'undo', at: '2026-10-06T12:00:00.000Z' })]
    expect(foldClaims(claims, KEY)).toEqual({ verdict: 'none' })
  })

  it('Given a reject then an undo, should return none', () => {
    const claims = [
      claim({ id: 'c1', verdict: 'reject' }),
      claim({ id: 'c2', verdict: 'undo', at: '2026-10-06T12:00:00.000Z' }),
    ]
    expect(foldClaims(claims, KEY)).toEqual({ verdict: 'none' })
  })

  it('Given a confirm then a reject, should return the reject', () => {
    const claims = [claim({ id: 'c1' }), claim({ id: 'c2', verdict: 'reject', at: '2026-10-06T12:00:00.000Z' })]
    expect(foldClaims(claims, KEY)).toMatchObject({ verdict: 'reject', claimId: 'c2' })
  })

  it('Given an undo alone, should return none', () => {
    expect(foldClaims([claim({ verdict: 'undo' })], KEY)).toEqual({ verdict: 'none' })
  })

  it('Given claims with equal times, should order them by id', () => {
    const claims = [claim({ id: 'b', verdict: 'undo' }), claim({ id: 'a', verdict: 'confirm' })]
    expect(foldClaims(claims, KEY)).toEqual({ verdict: 'none' })
    const reversed = [claim({ id: 'a', verdict: 'undo' }), claim({ id: 'b', verdict: 'confirm' })]
    expect(foldClaims(reversed, KEY)).toMatchObject({ verdict: 'confirm', claimId: 'b' })
  })

  it('Given a claim with an unparseable time, should ignore it', () => {
    expect(foldClaims([claim({ at: 'not-a-date' })], KEY)).toEqual({ verdict: 'none' })
  })

  it('Given claims for other keys, should ignore them', () => {
    expect(foldClaims([claim({ hypothesisKey: 'shift:other:higher' })], KEY)).toEqual({ verdict: 'none' })
  })

  it('Given claims in any input order, should fold by time', () => {
    const early = claim({ id: 'c1', verdict: 'confirm', at: '2026-10-01T00:00:00.000Z' })
    const late = claim({ id: 'c2', verdict: 'undo', at: '2026-10-02T00:00:00.000Z' })
    expect(foldClaims([late, early], KEY)).toEqual({ verdict: 'none' })
  })
})
