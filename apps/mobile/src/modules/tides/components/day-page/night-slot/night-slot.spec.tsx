import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({ dream: null as Models.DreamEntry | null }))
vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) => createElement(name, props, props.children as never)
  return { View: primitive('View'), Text: primitive('Text'), StyleSheet: { create: (value: unknown) => value } }
})
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))
vi.mock('expo-haptics', () => ({ impactAsync: () => Promise.resolve(), ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('@tides/ui', () => ({ Pressable: (props: Record<string, unknown>) => createElement('Pressable', props, props.children as never) }))
vi.mock('@tides/ui/theme', () => ({ useTheme: () => ({ scheme: 'dark' }), byScheme: () => () => new Proxy({}, { get: () => ({}) }) }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('./hooks/use-night-before', () => ({ useNightBefore: () => mocks.dream }))

vi.mock('../../../tides.layout', () => ({ MOOD_WORD_KEYS: ['w0', 'w1', 'w2', 'w3', 'w4'] }))
vi.mock('../../../hooks/journey-entry-view', () => ({ moodLabelFromDescriptor: (slot: number, _descriptor: string, words: string[]) => words[slot] }))

import { NightSlot } from './night-slot'

const mounted: TestRenderer.ReactTestRenderer[] = []
beforeEach(() => { mocks.dream = null })
afterEach(() => { act(() => mounted.splice(0).forEach((tree) => tree.unmount())) })

describe('[NightSlot]', () => {
  it('Given no dream the night before, should render nothing', () => {
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => { renderer = TestRenderer.create(createElement(NightSlot, { entry: { capturedAt: '2026-10-29T10:00:00Z' } as Models.MoodEntry, onOpenDream: vi.fn() })) })
    mounted.push(renderer)
    expect(renderer.toJSON()).toBeNull()
  })

  it('Given a dream, should show the night-before eyebrow, its preview and open that dream on press', () => {
    mocks.dream = { id: 'd1', localDayKey: '2026-10-29', text: 'Agua\nhasta   las rodillas.', moodSlot: 1, descriptor: 'x' } as Models.DreamEntry
    const onOpenDream = vi.fn()
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => { renderer = TestRenderer.create(createElement(NightSlot, { entry: { capturedAt: '2026-10-29T10:00:00Z' } as Models.MoodEntry, onOpenDream })) })
    mounted.push(renderer)
    const texts = renderer.root.findAllByType('Text' as never).map((node) => node.props.children)
    expect(texts).toContain('journey.night.before')
    expect(texts).toContain('Agua hasta las rodillas.')
    act(() => renderer.root.findByType('Pressable' as never).props.onPress())
    expect(onOpenDream).toHaveBeenCalledWith('d1')
  })
})
