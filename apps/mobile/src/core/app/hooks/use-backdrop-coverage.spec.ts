import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useBackdropCoverage } from './use-backdrop-coverage'

type Api = ReturnType<typeof useBackdropCoverage>

type Props = Parameters<typeof useBackdropCoverage>[0]

const BASE_PROPS: Props = {
  entryOpen: false,
  youOpen: false,
  settingsVisible: false,
  supportOpen: false,
  paywallOpen: false,
  trialWelcomeVisible: false,
  trialEndingVisible: false,
}

const renderCoverage = () => {
  const captured: { current: Api | null } = { current: null }
  const Probe = (props: Props) => {
    captured.current = useBackdropCoverage(props)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, BASE_PROPS))
  })
  const update = (props: Partial<Props>) => {
    act(() => {
      renderer.update(createElement(Probe, { ...BASE_PROPS, ...props }))
    })
  }
  const unmount = () => {
    act(() => {
      renderer.unmount()
    })
  }
  return { captured, update, unmount }
}

describe('[useBackdropCoverage]', () => {
  it('Given two overlays open together, should stay covered while either remains open', () => {
    const { captured, update } = renderCoverage()

    update({ entryOpen: true, youOpen: true })
    expect(captured.current!.covered).toBe(true)

    update({ entryOpen: false, youOpen: true })
    expect(captured.current!.covered).toBe(true)

    update({ entryOpen: false, youOpen: false })
    expect(captured.current!.covered).toBe(false)
  })

  it('Given settings begins dismissing while support opens, should cover for support even though settings no longer counts', () => {
    const { captured, update } = renderCoverage()

    update({ settingsVisible: true })
    expect(captured.current!.covered).toBe(true)

    act(() => {
      captured.current!.onSettingsDismissStart()
    })
    update({ settingsVisible: true })
    expect(captured.current!.covered).toBe(false)

    update({ settingsVisible: true, supportOpen: true })
    expect(captured.current!.covered).toBe(true)
  })

  it('Given a dismissal that never completes, should stay uncovered indefinitely, then re-arm on the next open', () => {
    const { captured, update } = renderCoverage()

    update({ settingsVisible: true })
    act(() => {
      captured.current!.onSettingsDismissStart()
    })
    update({ settingsVisible: true })
    expect(captured.current!.covered).toBe(false)

    for (let i = 0; i < 5; i++) {
      update({ settingsVisible: true })
      expect(captured.current!.covered).toBe(false)
    }

    update({ settingsVisible: false })
    expect(captured.current!.covered).toBe(false)

    update({ settingsVisible: true })
    expect(captured.current!.covered).toBe(true)
  })

  it('Given a remount mid-dismissal, should not carry the dismissing flag over from the previous instance', () => {
    const first = renderCoverage()
    first.update({ settingsVisible: true })
    act(() => {
      first.captured.current!.onSettingsDismissStart()
    })
    first.update({ settingsVisible: true })
    expect(first.captured.current!.covered).toBe(false)
    first.unmount()

    const second = renderCoverage()
    second.update({ settingsVisible: true })
    expect(second.captured.current!.covered).toBe(true)
  })

  it('Given trial-welcome opens while settings is mid-dismiss, should cover for trial-welcome regardless of the settings dismissal state', () => {
    const { captured, update } = renderCoverage()

    update({ settingsVisible: true })
    act(() => {
      captured.current!.onSettingsDismissStart()
    })
    update({ settingsVisible: true })
    expect(captured.current!.covered).toBe(false)

    update({ settingsVisible: true, trialWelcomeVisible: true })
    expect(captured.current!.covered).toBe(true)
  })

  it('Given the trial-ending moment is visible, should pause the ambient motion behind it', () => {
    const { captured, update } = renderCoverage()

    expect(captured.current!.covered).toBe(false)

    update({ trialEndingVisible: true })
    expect(captured.current!.covered).toBe(true)
  })
})
