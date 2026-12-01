import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  turnOn: vi.fn(),
  skip: vi.fn(),
  granting: false,
  failed: false,
  args: null as { onDone: () => void; onGranted?: () => void } | null,
}))

vi.mock('../awareness-intro-popup', () => ({
  AwarenessIntroPopup: (props: Record<string, unknown>) => createElement('AwarenessIntroPopup', props),
}))
vi.mock('../../hooks/use-awareness-intro-answer', () => ({
  useAwarenessIntroAnswer: (args: { onDone: () => void; onGranted?: () => void }) => {
    mocks.args = args
    return { granting: mocks.granting, failed: mocks.failed, turnOn: mocks.turnOn, skip: mocks.skip }
  },
}))

import { AwarenessIntroHost } from './awareness-intro-host'

const render = (props: Partial<Parameters<typeof AwarenessIntroHost>[0]> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(AwarenessIntroHost, { visible: true, onClose: vi.fn(), ...props }))
  })
  return renderer.root.findByType('AwarenessIntroPopup' as never)
}

describe('[AwarenessIntroHost]', () => {
  beforeEach(() => {
    mocks.turnOn.mockReset()
    mocks.skip.mockReset()
    mocks.granting = false
    mocks.failed = false
    mocks.args = null
  })

  it('Given visibility, should hand it to the existing intro popup', () => {
    expect(render({ visible: false }).props.visible).toBe(false)
    expect(render({ visible: true }).props.visible).toBe(true)
  })

  it('Given the answer is in flight or failed, should show that state in the popup', () => {
    mocks.granting = true
    mocks.failed = true
    expect(render().props).toMatchObject({ granting: true, failed: true })
  })

  it('Given the person turns it on or skips, should route both through the one answer hook', () => {
    const popup = render()

    popup.props.onTurnOn()
    popup.props.onSkip()

    expect(mocks.turnOn).toHaveBeenCalledTimes(1)
    expect(mocks.skip).toHaveBeenCalledTimes(1)
  })

  it('Given a close and a grant callback, should give both to the answer hook', () => {
    const onClose = vi.fn()
    const onGranted = vi.fn()
    render({ onClose, onGranted })

    expect(mocks.args).toEqual({ onDone: onClose, onGranted })
  })
})
