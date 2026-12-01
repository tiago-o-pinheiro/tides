import { describe, expect, it } from 'vitest'
import { resolveTriggerDetailCopy } from './trigger-detail.lib'

describe('[resolveTriggerDetailCopy] newInsight aside follows astrologyEnabled', () => {
  it('Given astrology is on, should use the shipped sky-framed aside', () => {
    const copy = resolveTriggerDetailCopy('newInsight', true, true)
    expect(copy.asideKey).toBe('you.notifications.new-insight.aside')
  })

  it('Given astrology is off, should use the pattern-framed aside', () => {
    const copy = resolveTriggerDetailCopy('newInsight', false, true)
    expect(copy.asideKey).toBe('you.notifications.new-insight.layerOff.aside')
  })
})

describe('[resolveTriggerDetailCopy] other triggers keep their own aside regardless of astrologyEnabled', () => {
  it.each(['moonPhase', 'dailyReminder'] as const)(
    'Given astrology is off, %s should keep its shipped aside',
    (id) => {
      const onCopy = resolveTriggerDetailCopy(id, true, true)
      const offCopy = resolveTriggerDetailCopy(id, false, true)
      expect(offCopy.asideKey).toBe(onCopy.asideKey)
    },
  )
})

describe('[resolveTriggerDetailCopy] toggleDisabled follows the master switch only', () => {
  it('Given the master is on and astrology is on, should enable the toggle', () => {
    expect(resolveTriggerDetailCopy('moonSign', true, true).toggleDisabled).toBe(false)
  })

  it('Given the master is off, should disable the toggle', () => {
    expect(resolveTriggerDetailCopy('moonSign', true, false).toggleDisabled).toBe(true)
  })
})

describe('[resolveTriggerDetailCopy] moonSign is gated by the astrology layer', () => {
  it('Given astrology is off, should gate the row, disable the toggle, and swap the sub to the hint', () => {
    const copy = resolveTriggerDetailCopy('moonSign', false, true)
    expect(copy.gatedByLayer).toBe(true)
    expect(copy.toggleDisabled).toBe(true)
    expect(copy.subKey).toBe('you.notifications.moon-sign.hint.off')
  })

  it('Given astrology is on, should not gate the row and keep the frequency sub', () => {
    const copy = resolveTriggerDetailCopy('moonSign', true, true)
    expect(copy.gatedByLayer).toBe(false)
    expect(copy.subKey).toBe('you.notifications.moon-sign.sub')
  })

  it.each(['moonPhase', 'newInsight', 'dailyReminder'] as const)(
    'Given astrology is off, %s should never be gated by the layer',
    (id) => {
      expect(resolveTriggerDetailCopy(id, false, true).gatedByLayer).toBe(false)
    },
  )
})

describe('[resolveTriggerDetailCopy] New in Echoes sub follows the layer', () => {
  it('Given astrology is off, should use the layer-off sub', () => {
    expect(resolveTriggerDetailCopy('newInsight', false, true).subKey).toBe(
      'you.notifications.new-insight.layerOff.sub',
    )
  })

  it('Given astrology is on, should use the regular sub', () => {
    expect(resolveTriggerDetailCopy('newInsight', true, true).subKey).toBe(
      'you.notifications.new-insight.sub',
    )
  })
})
