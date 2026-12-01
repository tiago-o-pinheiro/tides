import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useConsentToggles } from './use-consent-toggles'

const renderConsentToggles = () => {
  let captured: ReturnType<typeof useConsentToggles> | undefined
  const Probe = () => {
    captured = useConsentToggles()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return {
    get result() {
      return captured!
    },
  }
}

describe('[useConsentToggles]', () => {
  it('Given first mount, should pre-select only the daily reminder', () => {
    const hook = renderConsentToggles()

    expect(hook.result.values).toEqual({
      dailyReminder: true,
      newInsight: false,
      moonPhase: false,
    })
    expect(hook.result.master).toBe(true)
  })

  it('Given one trigger is switched on, should update only that key', () => {
    const hook = renderConsentToggles()

    act(() => {
      hook.result.setValue('moonPhase', true)
    })

    expect(hook.result.values).toEqual({
      dailyReminder: true,
      newInsight: false,
      moonPhase: true,
    })
  })

  it('Given every trigger is off, should derive master as false', () => {
    const hook = renderConsentToggles()

    act(() => {
      hook.result.setValue('dailyReminder', false)
    })

    expect(hook.result.master).toBe(false)
  })

  it('Given only the moon phase is on, should derive master as true', () => {
    const hook = renderConsentToggles()

    act(() => {
      hook.result.setValue('dailyReminder', false)
    })
    act(() => {
      hook.result.setValue('moonPhase', true)
    })

    expect(hook.result.master).toBe(true)
  })
})
