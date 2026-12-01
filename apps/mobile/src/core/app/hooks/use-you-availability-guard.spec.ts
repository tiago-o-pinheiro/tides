import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { useYouAvailabilityGuard } from './use-you-availability-guard'

const withNatal = {
  birthDate: '1989-07-16',
  birthTime: '12:00',
  birthPlace: 'Cacoal, Brazil',
  birthPlaceLat: -11.92,
  birthPlaceLng: -61.99,
} as Models.User
const withoutNatal = { birthDate: null, birthPlaceLat: null, birthPlaceLng: null } as unknown as Models.User

type Args = Parameters<typeof useYouAvailabilityGuard>[0]

const renderGuard = (args: Args) => {
  const Probe = (props: Args) => {
    useYouAvailabilityGuard(props)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, args))
  })
  return {
    rerender: (next: Args) => {
      act(() => {
        renderer.update(createElement(Probe, next))
      })
    },
  }
}

const onDismiss = vi.fn()

beforeEach(() => {
  onDismiss.mockClear()
})

describe('[useYouAvailabilityGuard]', () => {
  it('Given You is open and the layer is switched off underneath it, should dismiss You', () => {
    const guard = renderGuard({
      youOpen: true,
      questionsOpen: false,
      user: withNatal,
      astrologyEnabled: true,
      hasCheckIns: false,
      onDismiss,
    })
    expect(onDismiss).not.toHaveBeenCalled()

    guard.rerender({
      youOpen: true,
      questionsOpen: false,
      user: withNatal,
      astrologyEnabled: false,
      hasCheckIns: false,
      onDismiss,
    })

    expect(onDismiss).toHaveBeenCalledOnce()
  })

  it('Given You is open on check-ins alone, should not dismiss when the layer is switched off', () => {
    const guard = renderGuard({
      youOpen: true,
      questionsOpen: false,
      user: withNatal,
      astrologyEnabled: true,
      hasCheckIns: true,
      onDismiss,
    })

    guard.rerender({
      youOpen: true,
      questionsOpen: false,
      user: withNatal,
      astrologyEnabled: false,
      hasCheckIns: true,
      onDismiss,
    })

    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('Given You is open on check-ins alone, should not dismiss when the birth details are removed', () => {
    const guard = renderGuard({
      youOpen: true,
      questionsOpen: false,
      user: withNatal,
      astrologyEnabled: true,
      hasCheckIns: true,
      onDismiss,
    })

    guard.rerender({
      youOpen: true,
      questionsOpen: false,
      user: withoutNatal,
      astrologyEnabled: true,
      hasCheckIns: true,
      onDismiss,
    })

    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('Given You is open and the birth details are removed underneath it, should dismiss You', () => {
    const guard = renderGuard({
      youOpen: true,
      questionsOpen: false,
      user: withNatal,
      astrologyEnabled: true,
      hasCheckIns: false,
      onDismiss,
    })

    guard.rerender({
      youOpen: true,
      questionsOpen: false,
      user: withoutNatal,
      astrologyEnabled: true,
      hasCheckIns: false,
      onDismiss,
    })

    expect(onDismiss).toHaveBeenCalledOnce()
  })

  it('Given You is open and the layer stays on, should never dismiss You', () => {
    const guard = renderGuard({
      youOpen: true,
      questionsOpen: false,
      user: withNatal,
      astrologyEnabled: true,
      hasCheckIns: false,
      onDismiss,
    })

    guard.rerender({
      youOpen: true,
      questionsOpen: false,
      user: { ...withNatal },
      astrologyEnabled: true,
      hasCheckIns: false,
      onDismiss,
    })

    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('Given the questions flow is open over You and the layer is switched off, should not pull the stack out from under it', () => {
    const guard = renderGuard({
      youOpen: true,
      questionsOpen: true,
      user: withNatal,
      astrologyEnabled: true,
      hasCheckIns: false,
      onDismiss,
    })

    guard.rerender({
      youOpen: true,
      questionsOpen: true,
      user: withNatal,
      astrologyEnabled: false,
      hasCheckIns: false,
      onDismiss,
    })

    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('Given the flow closes while the layer is still off, should dismiss You then', () => {
    const guard = renderGuard({
      youOpen: true,
      questionsOpen: true,
      user: withNatal,
      astrologyEnabled: false,
      hasCheckIns: false,
      onDismiss,
    })
    expect(onDismiss).not.toHaveBeenCalled()

    guard.rerender({
      youOpen: true,
      questionsOpen: false,
      user: withNatal,
      astrologyEnabled: false,
      hasCheckIns: false,
      onDismiss,
    })

    expect(onDismiss).toHaveBeenCalledOnce()
  })

  it('Given You is closed and the layer is switched off, should not fire a dismissal', () => {
    const guard = renderGuard({
      youOpen: false,
      questionsOpen: false,
      user: withNatal,
      astrologyEnabled: true,
      hasCheckIns: false,
      onDismiss,
    })

    guard.rerender({
      youOpen: false,
      questionsOpen: false,
      user: withNatal,
      astrologyEnabled: false,
      hasCheckIns: false,
      onDismiss,
    })

    expect(onDismiss).not.toHaveBeenCalled()
  })
})
