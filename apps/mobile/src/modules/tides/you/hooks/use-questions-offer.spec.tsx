import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  blob: null as unknown,
  userId: 'user-1' as string | null,
  birthDate: null as string | null,
  hasField: true,
  isLoading: false,
  respondedAt: null as string | null,
  holdsAnswers: null as boolean | null,
  isResolved: true,
  standing: 'granted' as 'never-asked' | 'refused' | 'granted',
  questionsEnabled: true,
}))

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (t: number) => t,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (t: number) => t,
    cubic: (t: number) => t,
  },
}))

vi.mock('../../../../core/services/auth', () => ({
  useAuth: () => ({
    user:
      mocks.userId === null
        ? null
        : {
            id: mocks.userId,
            birthDate: mocks.birthDate,
            questionsEnabled: mocks.questionsEnabled,
          },
  }),
}))

vi.mock('../../../../core/services/cache', () => ({
  questionsOfferCache: {
    read: () => mocks.blob,
    write: (value: unknown) => {
      mocks.blob = value
    },
    isHydrated: () => true,
    whenHydrated: async () => {},
  },
}))

vi.mock('./use-affect-field', () => ({
  useAffectField: () => ({ hasField: mocks.hasField, isLoading: mocks.isLoading }),
}))

vi.mock('../../hooks/use-questions-consent', () => ({
  useQuestionsConsent: () => ({
    standing: mocks.standing,
    isResolved: mocks.isResolved,
  }),
}))

vi.mock('../../hooks/use-questions-state', () => ({
  useQuestionsState: () => ({
    holdsAnswers: mocks.holdsAnswers ?? mocks.respondedAt !== null,
    answeredItemCount: 0,
    respondedAt: mocks.respondedAt,
    isResolved: mocks.isResolved,
  }),
}))

// The one writer of a consent standing in the codebase. A decline is a cadence
// dismissal, not a consent act (H1/H2) — this module must stay untouched by it.
const recordQuestionsConsent = vi.fn()
vi.mock('../../../../core/services/questions/record-questions-consent', () => ({
  recordQuestionsConsent,
}))

import { markQuestionsSetKept } from '../../../../core/services/questions/questions-offer-record'
import { useQuestionsOffer } from './use-questions-offer'

type Observed = ReturnType<typeof useQuestionsOffer>

const NOW = Date.parse('2026-09-01T10:00:00.000Z')
const MS_PER_DAY = 24 * 60 * 60 * 1000

const daysAgo = (days: number): string => new Date(NOW - days * MS_PER_DAY).toISOString()

const advanceDays = (days: number): void => {
  vi.setSystemTime(new Date(Date.now() + days * MS_PER_DAY))
}

const openYou = (): {
  latest: () => Observed
  rerender: () => void
  unmount: () => void
} => {
  const seen: Observed[] = []
  const Probe = ({ pass }: { pass: number }) => {
    void pass
    seen.push(useQuestionsOffer())
    return null
  }
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(Probe, { pass: 0 }))
  })
  const created = tree as unknown as TestRenderer.ReactTestRenderer
  let pass = 0
  return {
    latest: () => seen[seen.length - 1] as Observed,
    rerender: () => {
      pass += 1
      act(() => created.update(createElement(Probe, { pass })))
    },
    unmount: () => act(() => created.unmount()),
  }
}

const openAndClose = (): Observed => {
  const session = openYou()
  const last = session.latest()
  session.unmount()
  return last
}

const storedCount = (): number =>
  (mocks.blob as { youOpenCount?: number } | null)?.youOpenCount ?? 0

const storedDeclinedAt = (): string | null =>
  (mocks.blob as { declinedAt?: string | null } | null)?.declinedAt ?? null

describe('[useQuestionsOffer]', () => {
  beforeEach(() => {
    mocks.blob = null
    mocks.userId = 'user-1'
    mocks.birthDate = null
    mocks.hasField = true
    mocks.isLoading = false
    mocks.respondedAt = null
    mocks.holdsAnswers = null
    mocks.isResolved = true
    mocks.standing = 'granted'
    mocks.questionsEnabled = true
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(NOW))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the first opening of You, should ask for nothing', () => {
    expect(openAndClose().visible).toBe(false)
    expect(storedCount()).toBe(1)
  })

  it('Given the second opening, should offer', () => {
    openAndClose()

    expect(openAndClose().visible).toBe(true)
  })

  it('Given a long-standing account that has never answered, should keep offering rather than falling silent after four openings', () => {
    openAndClose()

    for (let opening = 0; opening < 8; opening += 1) {
      expect(openAndClose().visible).toBe(true)
    }
    expect(storedCount()).toBe(9)
  })

  it('Given a set kept fourteen days ago, should say nothing however often You is opened', () => {
    mocks.respondedAt = daysAgo(14)

    openAndClose()

    expect(openAndClose().visible).toBe(false)
    expect(openAndClose().visible).toBe(false)
  })

  it('Given a set kept sixteen days ago, should offer again', () => {
    mocks.respondedAt = daysAgo(16)

    openAndClose()

    expect(openAndClose().visible).toBe(true)
  })

  it('Given a set kept exactly one cycle ago, should offer again', () => {
    mocks.respondedAt = daysAgo(15)

    openAndClose()

    expect(openAndClose().visible).toBe(true)
  })

  it('Given a fresh set that goes stale while the account keeps opening You, should return without anything being stored', () => {
    mocks.respondedAt = daysAgo(2)
    openAndClose()

    expect(openAndClose().visible).toBe(false)

    advanceDays(14)

    expect(openAndClose().visible).toBe(true)
  })

  it('Given the flow was opened and left half-answered, should still offer on the next opening of You — nothing was kept, so nothing was spent', () => {
    openAndClose()
    const offered = openYou()

    expect(offered.latest().visible).toBe(true)
    offered.unmount()

    expect(openAndClose().visible).toBe(true)
    expect(openAndClose().visible).toBe(true)
  })

  it('Given the flow was opened and left, should record no moment at all — an abandoned pass leaves the record as it found it', () => {
    openAndClose()
    const offered = openYou()
    offered.unmount()

    expect(storedDeclinedAt()).toBeNull()
    expect((mocks.blob as { keptAt?: string | null }).keptAt).toBeNull()
  })

  it('Given a set kept on this device, should fall silent at once rather than waiting for the server to confirm it — the offline case, and the flash the moment the flow closes', () => {
    openAndClose()
    const offered = openYou()

    expect(offered.latest().visible).toBe(true)
    act(() => markQuestionsSetKept('user-1'))
    expect(offered.latest().visible).toBe(false)
    offered.unmount()

    expect(openAndClose().visible).toBe(false)
  })

  it('Given a set kept on this device that the queue never delivered, should offer again once the cycle turns', () => {
    openAndClose()
    const offered = openYou()
    act(() => markQuestionsSetKept('user-1'))
    offered.unmount()

    expect(openAndClose().visible).toBe(false)

    advanceDays(15)

    expect(openAndClose().visible).toBe(true)
  })

  it('Given a decline and a set that is already stale, should still wait for the cycle to turn', () => {
    mocks.respondedAt = daysAgo(40)
    openAndClose()
    const offered = openYou()
    act(() => offered.latest().dismiss())
    offered.unmount()

    expect(openAndClose().visible).toBe(false)

    advanceDays(15)

    expect(openAndClose().visible).toBe(true)
  })

  it('Given the offer is declined, should say nothing until the cycle turns — a "not now" rather than a "never"', () => {
    openAndClose()
    const offered = openYou()

    expect(offered.latest().visible).toBe(true)
    act(() => offered.latest().dismiss())
    expect(offered.latest().visible).toBe(false)
    offered.unmount()

    expect(openAndClose().visible).toBe(false)

    advanceDays(14)

    expect(openAndClose().visible).toBe(false)

    advanceDays(1)

    expect(openAndClose().visible).toBe(true)
  })

  it('Given the offer is declined, should record when it was rather than that it was', () => {
    openAndClose()
    const offered = openYou()
    act(() => offered.latest().dismiss())
    offered.unmount()

    expect(storedDeclinedAt()).toBe(new Date(NOW).toISOString())
  })

  it('Given the offer is declined and the device is closed, should still be spent on the next launch — a dismiss that forgot would re-nag', () => {
    openAndClose()
    const offered = openYou()
    act(() => offered.latest().dismiss())
    offered.unmount()

    expect(openAndClose().visible).toBe(false)
    expect(openAndClose().visible).toBe(false)

    advanceDays(15)

    expect(openAndClose().visible).toBe(true)
  })

  it('Given a decline and a kept set, should write one record holding both moments apart — a decline is device-local forever, a kept set only until the server says so', () => {
    openAndClose()
    const offered = openYou()
    act(() => offered.latest().dismiss())
    advanceDays(1)
    act(() => markQuestionsSetKept('user-1'))
    offered.unmount()

    expect(mocks.blob).toEqual({
      userId: 'user-1',
      youOpenCount: 2,
      declinedAt: new Date(NOW).toISOString(),
      keptAt: new Date(NOW + MS_PER_DAY).toISOString(),
    })
  })

  it('Given the offer is declined, should never write, read, or touch a consent standing — a decline is a cadence dismissal, not the refusal H1/H2 forbid re-soliciting', () => {
    openAndClose()
    const offered = openYou()
    act(() => offered.latest().dismiss())
    act(() => offered.latest().dismiss())
    offered.unmount()

    expect(recordQuestionsConsent).not.toHaveBeenCalled()
    expect(mocks.standing).toBe('granted')
  })

  it('Given the offer was declined under a standing that was never asked, should still offer again once the cycle turns rather than staying silent the way a refusal would', () => {
    mocks.standing = 'never-asked'
    openAndClose()
    const offered = openYou()
    act(() => offered.latest().dismiss())
    offered.unmount()

    expect(openAndClose().visible).toBe(false)

    advanceDays(15)

    expect(openAndClose().visible).toBe(true)
    expect(recordQuestionsConsent).not.toHaveBeenCalled()
  })

  it('Given a moment the wire made unreadable, should offer rather than fall silent forever', () => {
    mocks.respondedAt = 'not-a-moment'

    openAndClose()

    expect(openAndClose().visible).toBe(true)
  })

  it('Given a record left by an older build that spent a cycle on merely entering, should not be silenced by it', () => {
    mocks.blob = { userId: 'user-1', youOpenCount: 4, enteredAt: new Date(NOW).toISOString() }

    expect(openAndClose().visible).toBe(true)
  })

  it('Given one opening of You, should count it once however many times the surface re-renders', () => {
    const session = openYou()
    session.rerender()
    session.rerender()
    session.unmount()

    expect(storedCount()).toBe(1)
  })

  it('Given the map is still loading, should neither offer nor spend an opening', () => {
    mocks.hasField = false
    mocks.isLoading = true

    expect(openAndClose().visible).toBe(false)
    expect(openAndClose().visible).toBe(false)
    expect(storedCount()).toBe(0)

    mocks.hasField = true
    mocks.isLoading = false

    expect(openAndClose().visible).toBe(false)
    expect(openAndClose().visible).toBe(true)
  })

  it('Given a mount that begins loading and then draws, should count that opening exactly once', () => {
    mocks.hasField = false
    mocks.isLoading = true
    const session = openYou()

    expect(session.latest().visible).toBe(false)
    expect(storedCount()).toBe(0)

    mocks.hasField = true
    mocks.isLoading = false
    session.rerender()
    session.rerender()
    session.unmount()

    expect(storedCount()).toBe(1)
  })

  it('Given no drawing at all, should not count an opening of an empty page', () => {
    mocks.hasField = false
    mocks.isLoading = false

    openAndClose()
    openAndClose()

    expect(storedCount()).toBe(0)
  })

  it('Given no stored birth date, should not suppress the offer', () => {
    mocks.birthDate = null
    openAndClose()

    expect(openAndClose().visible).toBe(true)
  })

  it('Given a stored birth date that puts the account under sixteen, should render nothing and explain nothing', () => {
    mocks.birthDate = '2015-01-01'
    openAndClose()

    expect(openAndClose().visible).toBe(false)

    advanceDays(30)

    expect(openAndClose().visible).toBe(false)
  })

  it('Given the server has not answered yet, should neither offer nor spend an opening', () => {
    mocks.isResolved = false

    openAndClose()
    openAndClose()

    expect(storedCount()).toBe(0)

    mocks.isResolved = true

    expect(openAndClose().visible).toBe(false)
    expect(openAndClose().visible).toBe(true)
  })

  it('Given a refusal, should never offer and should spend no opening — the one standing that still stops the offer', () => {
    mocks.standing = 'refused'

    openAndClose()
    openAndClose()
    openAndClose()

    expect(openAndClose().visible).toBe(false)
    expect(storedCount()).toBe(0)
  })

  it.each(['never-asked', 'granted'] as const)(
    'Given a consent standing of %s, should offer on the second opening exactly as the other does — the act happens inside the flow, so a never-ask is a door rather than a wall',
    (standing) => {
      mocks.standing = standing

      expect(openAndClose().visible).toBe(false)

      expect(openAndClose().visible).toBe(true)
      expect(storedCount()).toBe(2)
    },
  )

  it('Given an account that was never asked, should carry the explanation surface that holds the act — an offer that opened straight onto the first question would ask nothing', () => {
    mocks.standing = 'never-asked'
    mocks.respondedAt = null

    openAndClose()

    expect(openAndClose().showIntro).toBe(true)
  })

  it.each(['never-asked', 'refused'] as const)(
    'Given answers held under a consent standing of %s, should still carry the explanation surface — an erased decision record leaves the answers in place, and the server would refuse the write',
    (standing) => {
      mocks.standing = standing
      mocks.holdsAnswers = true
      mocks.respondedAt = daysAgo(90)

      openAndClose()

      expect(openAndClose().showIntro).toBe(true)
    },
  )

  it('Given consent already granted, should go straight to the first question whether or not a set is held — the explanation is the act, and it has been performed', () => {
    mocks.standing = 'granted'
    mocks.holdsAnswers = false
    mocks.respondedAt = null

    openAndClose()

    expect(openAndClose().showIntro).toBe(false)
  })

  it('Given a refusal that is then reversed on the server, should offer again — the refusal is the wall, and it is not permanent', () => {
    mocks.standing = 'refused'

    openAndClose()
    openAndClose()
    openAndClose()

    expect(openAndClose().visible).toBe(false)

    mocks.standing = 'granted'

    expect(openAndClose().visible).toBe(false)
    expect(openAndClose().visible).toBe(true)
  })

  it('Given another account signs in, should not inherit the previous one’s openings', () => {
    openAndClose()
    openAndClose()
    mocks.userId = 'user-2'

    expect(openAndClose().visible).toBe(false)
  })

  it('Given the feature is dark, should stay silent however many times You is opened — and should spend no opening on a dark feature', () => {
    mocks.questionsEnabled = false

    expect(openAndClose().visible).toBe(false)
    expect(openAndClose().visible).toBe(false)
    expect(openAndClose().visible).toBe(false)
    expect(storedCount()).toBe(0)
  })

  it('Given the feature is dark but a resolved, granted, long-stale state reaches the hook anyway, should still stay silent', () => {
    mocks.questionsEnabled = false
    mocks.isResolved = true
    mocks.standing = 'granted'
    mocks.respondedAt = daysAgo(400)
    mocks.blob = { userId: 'user-1', youOpenCount: 40, declinedAt: null, keptAt: null }

    expect(openAndClose().visible).toBe(false)
  })

  it('Given the feature is lit again on the same account, should offer from the state it left — nothing was erased while it was dark', () => {
    mocks.questionsEnabled = false
    openAndClose()
    openAndClose()

    mocks.questionsEnabled = true

    expect(openAndClose().visible).toBe(false)
    expect(openAndClose().visible).toBe(true)
  })
})
