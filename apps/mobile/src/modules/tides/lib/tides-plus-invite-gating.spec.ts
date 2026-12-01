import { describe, it, expect } from 'vitest'
import {
  shouldShowEcoInvite,
  shouldShowPatternInvite,
  shouldShowWeeklyInvite,
} from './tides-plus-invite-gating'

const ecoBase = {
  isPremium: false,
  hasOpenPaywall: true,
  heroPresent: false,
  glimpseActive: false,
  patternInvitePresent: false,
  astrologyEnabled: true,
}

const weeklyBase = {
  isPremium: false,
  hasOpenPaywall: true,
  weeklyPresent: false,
  hasEntries: true,
}

const patternBase = {
  isPremium: false,
  hasOpenPaywall: true,
  patternPresent: true,
  glimpseActive: false,
}

describe('[shouldShowEcoInvite]', () => {
  it('Given a free user with the paywall open, no hero, no glimpse, should show', () => {
    expect(shouldShowEcoInvite(ecoBase)).toBe(true)
  })

  it('Given a premium user, should hide', () => {
    expect(shouldShowEcoInvite({ ...ecoBase, isPremium: true })).toBe(false)
  })

  it('Given the kill switch off (no open paywall), should hide', () => {
    expect(shouldShowEcoInvite({ ...ecoBase, hasOpenPaywall: false })).toBe(false)
  })

  it('Given a real horoscope hero present, should hide', () => {
    expect(shouldShowEcoInvite({ ...ecoBase, heroPresent: true })).toBe(false)
  })

  it('Given an active glimpse, should hide', () => {
    expect(shouldShowEcoInvite({ ...ecoBase, glimpseActive: true })).toBe(false)
  })

  it('Given the pattern invite line is showing, should hide', () => {
    expect(shouldShowEcoInvite({ ...ecoBase, patternInvitePresent: true })).toBe(
      false,
    )
  })

  it('Given the astrology layer is off, should hide even though every other gate would show', () => {
    expect(shouldShowEcoInvite({ ...ecoBase, astrologyEnabled: false })).toBe(false)
  })
})

describe('[shouldShowPatternInvite]', () => {
  it('Given a free user with the paywall open, a pattern, and no glimpse, should show', () => {
    expect(shouldShowPatternInvite(patternBase)).toBe(true)
  })

  it('Given a premium user, should hide', () => {
    expect(shouldShowPatternInvite({ ...patternBase, isPremium: true })).toBe(false)
  })

  it('Given the kill switch off (no open paywall), should hide', () => {
    expect(
      shouldShowPatternInvite({ ...patternBase, hasOpenPaywall: false }),
    ).toBe(false)
  })

  it('Given no pattern present, should hide', () => {
    expect(
      shouldShowPatternInvite({ ...patternBase, patternPresent: false }),
    ).toBe(false)
  })

  it('Given an active glimpse, should hide', () => {
    expect(shouldShowPatternInvite({ ...patternBase, glimpseActive: true })).toBe(
      false,
    )
  })

  it('Given the astrology layer is off, should still show — the layer-off copy names the lag depths and no chart', () => {
    expect(shouldShowPatternInvite(patternBase)).toBe(true)
  })
})

describe('[shouldShowWeeklyInvite]', () => {
  it('Given a free user with the paywall open, no weekly, and entries, should show', () => {
    expect(shouldShowWeeklyInvite(weeklyBase)).toBe(true)
  })

  it('Given a premium user, should hide', () => {
    expect(shouldShowWeeklyInvite({ ...weeklyBase, isPremium: true })).toBe(false)
  })

  it('Given the kill switch off (no open paywall), should hide', () => {
    expect(shouldShowWeeklyInvite({ ...weeklyBase, hasOpenPaywall: false })).toBe(
      false,
    )
  })

  it('Given a real weekly present, should hide', () => {
    expect(shouldShowWeeklyInvite({ ...weeklyBase, weeklyPresent: true })).toBe(
      false,
    )
  })

  it('Given no entries yet, should hide', () => {
    expect(shouldShowWeeklyInvite({ ...weeklyBase, hasEntries: false })).toBe(false)
  })
})

describe('[shouldShowPatternInvite] the leaning never buys the invite', () => {
  it('Given a leaning but no mature pattern, should hide — the provisional claim renders alone', () => {
    expect(shouldShowPatternInvite({ ...patternBase, patternPresent: false })).toBe(false)
  })
})
