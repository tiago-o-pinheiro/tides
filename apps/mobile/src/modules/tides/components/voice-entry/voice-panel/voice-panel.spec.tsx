import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { VoiceSessionState } from '../../../../voice'

const mocks = vi.hoisted(() => ({ reduceMotion: false }))

vi.mock('react-native', () => ({ StyleSheet: { create: (styles: unknown) => styles } }))
vi.mock('react-native-reanimated', () => {
  const fade = { duration: () => ({ easing: () => 'fade' }) }
  return {
    default: { View: (props: Record<string, unknown>) => createElement('Zone', props, props.children as never) },
    FadeIn: fade,
    FadeOut: fade,
    Easing: { bezier: () => () => 0 },
  }
})
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 34, top: 0, left: 0, right: 0 }) }))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Commit', props),
  VoiceOrb: (props: Record<string, unknown>) => createElement('Orb', props),
  VoiceStatus: (props: Record<string, unknown>) => createElement('Status', props),
  VoiceNotice: (props: Record<string, unknown>) => createElement('Notice', props, props.children as never),
  QuietAction: (props: Record<string, unknown>) => createElement('Quiet', props),
}))
vi.mock('../../../../../common/components', () => ({}))
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))

import { VoicePanel } from './voice-panel'
import type { VoicePanelModel } from '../hooks/use-voice-entry'

const state = (overrides: Partial<VoiceSessionState> = {}): VoiceSessionState => ({
  session: 1,
  status: 'idle',
  text: '',
  error: null,
  canRetry: false,
  reachedLimit: false,
  ...overrides,
})

const model = (overrides: Partial<VoicePanelModel> = {}): VoicePanelModel => ({
  state: state(),
  level: { value: 0 } as never,
  asking: false,
  slow: false,
  timedOut: false,
  overflowed: false,
  start: vi.fn(),
  stop: vi.fn(),
  retry: vi.fn(),
  writeInstead: vi.fn(),
  openSettings: vi.fn(),
  ...overrides,
})

const render = (panel: VoicePanelModel, onHeight: (height: number) => void = () => {}) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(VoicePanel, { panel, onHeight }))
  })
  return renderer!.root
}

const one = (root: TestRenderer.ReactTestInstance, type: string) => root.findAll((node) => (node.type as unknown) === type)

describe('[VoicePanel]', () => {
  beforeEach(() => {
    mocks.reduceMotion = false
  })

  it('Given idle, should show the orb and the invitation with the where-line, and start on a tap', () => {
    const panel = model()
    const root = render(panel)

    expect(one(root, 'Orb')[0]?.props.phase).toBe('idle')
    expect(one(root, 'Orb')[0]?.props.accessibilityLabel).toBe('voice.orb.start')
    expect(one(root, 'Status')[0]?.props).toMatchObject({ status: 'voice.idle', sub: 'voice.where.cloud' })
    act(() => one(root, 'Orb')[0]?.props.onPress())
    expect(panel.start).toHaveBeenCalled()
  })

  it('Given listening, should stop on a tap and label the orb Stop', () => {
    const panel = model({ state: state({ status: 'listening' }) })
    const root = render(panel)

    expect(one(root, 'Orb')[0]?.props.accessibilityLabel).toBe('voice.orb.stop')
    act(() => one(root, 'Orb')[0]?.props.onPress())
    expect(panel.stop).toHaveBeenCalled()
  })

  it('Given the microphone denied, should show the denied notice with Open Settings and Write instead and no orb', () => {
    const panel = model({ state: state({ status: 'error', error: 'permission-denied' }) })
    const root = render(panel)

    expect(one(root, 'Orb')).toHaveLength(0)
    expect(one(root, 'Notice')[0]?.props).toMatchObject({ title: 'voice.denied.title', body: 'voice.denied.body', glyph: 'mic-off' })
    expect(one(root, 'Commit').map((node) => node.props.label)).toEqual(['voice.action.settings'])
    act(() => one(root, 'Commit')[0]?.props.onPress())
    expect(panel.openSettings).toHaveBeenCalled()
    act(() => one(root, 'Quiet')[0]?.props.onPress())
    expect(panel.writeInstead).toHaveBeenCalled()
  })

  it('Given a first cloud failure, should offer one retry through the panel', () => {
    const panel = model({ state: state({ status: 'error', error: 'provider', canRetry: true }) })
    const root = render(panel)

    expect(one(root, 'Commit').map((node) => node.props.label)).toEqual(['voice.error.retry'])
    act(() => one(root, 'Commit')[0]?.props.onPress())
    expect(panel.retry).toHaveBeenCalled()
  })

  it('Given the cloud wait, should show the writing orb with no actions', () => {
    const root = render(model({ state: state({ status: 'transcribing' }) }))

    expect(one(root, 'Orb')[0]?.props.phase).toBe('writing')
    expect(one(root, 'Status')[0]?.props.status).toBe('voice.writing')
    expect(one(root, 'Commit')).toHaveLength(0)
  })

  it('Given the panel laid out, should report its height so the page can sit above it', () => {
    const onHeight = vi.fn()
    const root = render(model(), onHeight)
    act(() => one(root, 'Zone')[0]?.props.onLayout({ nativeEvent: { layout: { height: 274 } } }))

    expect(onHeight).toHaveBeenCalledWith(274)
  })

  it('Given reduced motion, should fade nothing in or out', () => {
    mocks.reduceMotion = true
    const zone = one(render(model()), 'Zone')[0]
    expect(zone?.props.entering).toBeUndefined()
    expect(zone?.props.exiting).toBeUndefined()
  })
})
