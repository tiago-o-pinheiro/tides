import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  blob: null as unknown,
}))

vi.mock('../cache', () => ({
  questionsOfferCache: {
    read: () => mocks.blob,
    write: (value: unknown) => {
      mocks.blob = value
    },
  },
}))

import {
  countQuestionsOfferOpening,
  declineQuestionsOffer,
  markQuestionsSetKept,
  readQuestionsOfferRecord,
  subscribeQuestionsOfferRecord,
} from './questions-offer-record'

const NOW = Date.parse('2026-09-09T10:00:00.000Z')

describe('[questionsOfferRecord]', () => {
  beforeEach(() => {
    mocks.blob = null
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(NOW))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given an opening of You, should raise the count and leave both moments alone', () => {
    countQuestionsOfferOpening('u1')
    countQuestionsOfferOpening('u1')

    expect(mocks.blob).toEqual({
      userId: 'u1',
      youOpenCount: 2,
      declinedAt: null,
      keptAt: null,
    })
  })

  it('Given a decline, should record the moment without disturbing the openings or a kept set', () => {
    countQuestionsOfferOpening('u1')
    markQuestionsSetKept('u1')
    vi.setSystemTime(new Date(NOW + 1000))
    declineQuestionsOffer('u1')

    expect(mocks.blob).toEqual({
      userId: 'u1',
      youOpenCount: 1,
      keptAt: new Date(NOW).toISOString(),
      declinedAt: new Date(NOW + 1000).toISOString(),
    })
  })

  it('Given a kept set, should record the moment without disturbing a standing decline', () => {
    declineQuestionsOffer('u1')
    vi.setSystemTime(new Date(NOW + 1000))
    markQuestionsSetKept('u1')

    expect(mocks.blob).toEqual({
      userId: 'u1',
      youOpenCount: 0,
      declinedAt: new Date(NOW).toISOString(),
      keptAt: new Date(NOW + 1000).toISOString(),
    })
  })

  it('Given another account, should start from nothing rather than inherit the record on the device', () => {
    countQuestionsOfferOpening('u1')
    declineQuestionsOffer('u1')

    countQuestionsOfferOpening('u2')

    expect(mocks.blob).toEqual({
      userId: 'u2',
      youOpenCount: 1,
      declinedAt: null,
      keptAt: null,
    })
    expect(readQuestionsOfferRecord('u1')).toBeNull()
  })

  it('Given a record left by an older build, should normalise the shape rather than carry a moment nothing reads', () => {
    mocks.blob = { userId: 'u1', youOpenCount: 4, enteredAt: new Date(NOW).toISOString() }

    countQuestionsOfferOpening('u1')

    expect(mocks.blob).toEqual({
      userId: 'u1',
      youOpenCount: 5,
      declinedAt: null,
      keptAt: null,
    })
  })

  it('Given a listener, should hear every write and stop hearing them once released', () => {
    const heard = vi.fn()
    const release = subscribeQuestionsOfferRecord(heard)

    countQuestionsOfferOpening('u1')
    declineQuestionsOffer('u1')
    markQuestionsSetKept('u1')

    expect(heard).toHaveBeenCalledTimes(3)

    release()
    markQuestionsSetKept('u1')

    expect(heard).toHaveBeenCalledTimes(3)
  })
})
