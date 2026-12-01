import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { QuestionsExit } from '../questions.types'

const mocks = vi.hoisted(() => ({
  appStateHandlers: [] as Array<(next: string) => void>,
  exit: null as ((exit: QuestionsExit) => void) | null,
  consentProp: null as ((decision: string) => void) | null,
  flowMounts: 0,
  flowUnmounts: 0,
  pendingTransitions: [] as Array<(finished: boolean) => void>,
  hazeShow: vi.fn(),
  record: vi.fn(),
  consent: vi.fn(),
}))

vi.mock('../../../../core/services/outbox', () => ({
  recordQuestionsResponse: mocks.record,
}))

vi.mock('../../../../core/services/questions', () => ({
  commitQuestionsConsent: mocks.consent,
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    StyleSheet: { create: (value: unknown) => value, absoluteFillObject: {} },
    AppState: {
      addEventListener: (_event: string, handler: (next: string) => void) => {
        mocks.appStateHandlers.push(handler)
        return {
          remove: () => {
            mocks.appStateHandlers = mocks.appStateHandlers.filter(
              (held) => held !== handler,
            )
          },
        }
      },
    },
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
    },
  }
})

vi.mock('react-native-reanimated', async () => {
  const react = await import('react')
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: { View: primitive('AnimatedView') },
    runOnJS:
      <Args extends unknown[]>(fn: (...args: Args) => void) =>
      (...args: Args) =>
        fn(...args),
    useAnimatedStyle: (factory: () => unknown) => factory(),
    useSharedValue: (initial: number) => react.useRef({ value: initial }).current,
    withTiming: (
      toValue: number,
      _config: unknown,
      callback?: (finished: boolean) => void,
    ) => {
      if (callback) mocks.pendingTransitions.push(callback)
      return toValue
    },
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('../../../../common/components', () => ({
  AtmosphereBackground: (props: { children?: ReactNode }) =>
    createElement('Atmosphere', null, props.children),
  useHaze: () => ({ show: mocks.hazeShow, dismissAll: () => {}, dedupeReset: () => {} }),
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (key: string) => key,
}))

vi.mock('./questions-flow', async () => {
  const react = await import('react')
  return {
    QuestionsFlow: (props: {
      onConsent: (decision: string) => void
      onExit: (exit: QuestionsExit) => void
    }) => {
      mocks.exit = props.onExit
      mocks.consentProp = props.onConsent
      react.useEffect(() => {
        mocks.flowMounts += 1
        return () => {
          mocks.flowUnmounts += 1
        }
      }, [])
      return null
    },
  }
})

import { QuestionsHost } from './questions-host'

const ANIMATED_VIEW: string = 'AnimatedView'

const onClose = vi.fn()

type HostProps = { open: boolean; showIntro: boolean; onClose: () => void }

const renderHost = (props: HostProps) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(QuestionsHost, props))
  })
  return {
    rerender: (next: HostProps) => {
      act(() => {
        renderer.update(createElement(QuestionsHost, next))
      })
    },
    surfaceTouches: () => {
      const layers = renderer.root.findAll(
        (node) => node.type === ANIMATED_VIEW,
      )
      expect(layers).toHaveLength(1)
      return layers[0]!.props.pointerEvents as string | undefined
    },
  }
}

const emitAppState = (next: string) => {
  act(() => {
    for (const handler of [...mocks.appStateHandlers]) handler(next)
  })
}

const finishTransition = () => {
  act(() => {
    const pending = [...mocks.pendingTransitions]
    mocks.pendingTransitions = []
    for (const callback of pending) callback(true)
  })
}

const exitWith = (exit: QuestionsExit) => {
  act(() => {
    mocks.exit?.(exit)
  })
}

beforeEach(() => {
  mocks.appStateHandlers = []
  mocks.exit = null
  mocks.flowMounts = 0
  mocks.flowUnmounts = 0
  mocks.pendingTransitions = []
  mocks.hazeShow.mockClear()
  mocks.record.mockClear()
  mocks.consent.mockClear()
  onClose.mockClear()
})

describe('[QuestionsHost] backgrounding', () => {
  it('Given the app goes to the background, should ask to close', () => {
    renderHost({ open: true, showIntro: true, onClose })

    emitAppState('background')

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('Given a Control Centre pull or an app-switcher peek, should stay exactly where it was', () => {
    renderHost({ open: true, showIntro: true, onClose })

    emitAppState('inactive')

    expect(onClose).not.toHaveBeenCalled()
    expect(mocks.flowUnmounts).toEqual(0)
  })

  it('Given the background close, should take the flow away at once — no farewell, and the buffer with it', () => {
    const host = renderHost({ open: true, showIntro: true, onClose })
    emitAppState('background')

    host.rerender({ open: false, showIntro: true, onClose })

    expect(mocks.flowUnmounts).toEqual(1)
  })

  it('Given an ordinary close, should let the surface leave before the flow goes', () => {
    const host = renderHost({ open: true, showIntro: true, onClose })

    host.rerender({ open: false, showIntro: true, onClose })

    expect(mocks.flowUnmounts).toEqual(0)

    finishTransition()

    expect(mocks.flowUnmounts).toEqual(1)
  })

  it('Given a background close and then a reopening, should mount a fresh flow', () => {
    const host = renderHost({ open: true, showIntro: true, onClose })
    emitAppState('background')
    host.rerender({ open: false, showIntro: true, onClose })
    finishTransition()

    host.rerender({ open: true, showIntro: true, onClose })

    expect(mocks.flowMounts).toEqual(2)
  })

  it('Given a background close and then a reopening and an ordinary close, should leave normally again', () => {
    const host = renderHost({ open: true, showIntro: true, onClose })
    emitAppState('background')
    host.rerender({ open: false, showIntro: true, onClose })
    finishTransition()
    host.rerender({ open: true, showIntro: true, onClose })

    host.rerender({ open: false, showIntro: true, onClose })

    expect(mocks.flowUnmounts).toEqual(1)
  })

  it('Given the flow is closed, should hold no AppState subscription', () => {
    renderHost({ open: false, showIntro: true, onClose })

    expect(mocks.appStateHandlers).toHaveLength(0)
  })
})

describe('[QuestionsHost] the line on the way out', () => {
  it('Given the user leaves having answered something, should whisper that nothing was written down', () => {
    renderHost({ open: true, showIntro: true, onClose })

    exitWith({
      reason: 'left',
      answers: [{ itemId: 'tempo', kind: 'answered', optionId: 'full' }],
    })

    expect(mocks.hazeShow).toHaveBeenCalledWith({
      message: 'you.questions.left.haze',
      tone: 'whisper',
      dedupeKey: 'questions.left',
    })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('Given the user leaves having passed an item, should still whisper — a pass is an answer given', () => {
    renderHost({ open: true, showIntro: true, onClose })

    exitWith({ reason: 'left', answers: [{ itemId: 'tempo', kind: 'passed' }] })

    expect(mocks.hazeShow).toHaveBeenCalledOnce()
  })

  it('Given the user leaves from consent with nothing answered, should say nothing at all', () => {
    renderHost({ open: true, showIntro: true, onClose })

    exitWith({ reason: 'left', answers: [] })

    expect(mocks.hazeShow).not.toHaveBeenCalled()
    expect(onClose).toHaveBeenCalledOnce()
  })

  it.each(['kept', 'discarded'] as const)(
    'Given the flow ends as %s, should say nothing and close',
    (reason) => {
      renderHost({ open: true, showIntro: true, onClose })

      exitWith({ reason, answers: [] })

      expect(mocks.hazeShow).not.toHaveBeenCalled()
      expect(onClose).toHaveBeenCalledOnce()
    },
  )
})

describe('[QuestionsHost] the one write', () => {
  const answers: QuestionsExit['answers'] = [
    { itemId: 'tempo', kind: 'answered', optionId: 'full' },
    { itemId: 'weight', kind: 'passed' },
  ]

  it('Given the keep press, should write exactly one response and tell the user nothing', () => {
    renderHost({ open: true, showIntro: true, onClose })

    exitWith({ reason: 'kept', answers })

    expect(mocks.record).toHaveBeenCalledOnce()
    expect(mocks.record).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: 'kept', answers }),
    )
    expect(mocks.hazeShow).not.toHaveBeenCalled()
  })

  it.each(['left', 'discarded', 'backgrounded'] as const)(
    'Given the flow ends as %s, should write nothing',
    (reason) => {
      renderHost({ open: true, showIntro: true, onClose })

      exitWith({ reason, answers })

      expect(mocks.record).not.toHaveBeenCalled()
    },
  )

  it('Given the app goes to the background mid-flow, should write nothing', () => {
    renderHost({ open: true, showIntro: true, onClose })

    emitAppState('background')

    expect(mocks.record).not.toHaveBeenCalled()
  })
})

describe('[QuestionsHost] the other write — the act itself', () => {
  it.each(['granted', 'refused'] as const)(
    'Given the flow reports a decision of %s, should send it straight through — the act is the one thing the host writes before any answer exists',
    (decision) => {
      renderHost({ open: true, showIntro: true, onClose })

      act(() => {
        mocks.consentProp!(decision)
      })

      expect(mocks.consent).toHaveBeenCalledExactlyOnceWith(decision)
      expect(mocks.record).not.toHaveBeenCalled()
    },
  )
})

describe('[QuestionsHost] the surface on its way out', () => {
  it('Given the flow is open, should take touches', () => {
    const host = renderHost({ open: true, showIntro: true, onClose })

    expect(host.surfaceTouches()).toEqual('auto')
  })

  it('Given an exit has begun, should take no touch while the surface is still on screen leaving', () => {
    const host = renderHost({ open: true, showIntro: true, onClose })
    exitWith({ reason: 'discarded', answers: [] })

    host.rerender({ open: false, showIntro: true, onClose })

    expect(host.surfaceTouches()).toEqual('none')
  })

  it('Given the flow is opened again, should take touches once more', () => {
    const host = renderHost({ open: true, showIntro: true, onClose })
    host.rerender({ open: false, showIntro: true, onClose })
    finishTransition()

    host.rerender({ open: true, showIntro: true, onClose })

    expect(host.surfaceTouches()).toEqual('auto')
  })
})
