import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native', () => ({
  View: 'View', Text: 'Text',
  StyleSheet: { create: (value: unknown) => value },
  Platform: { OS: 'ios', select: (choices: Record<string, unknown>) => choices.ios },
  useWindowDimensions: () => ({ fontScale: 1 }),
}))
vi.mock('react-native-reanimated', () => {
  const builder = { duration: () => builder, easing: () => builder, delay: () => builder }
  return {
    Easing: { bezier: () => (value: number) => value },
    FadeIn: builder, FadeInDown: builder, Keyframe: class { duration() { return this } },
    default: {},
  }
})
vi.mock('@tides/ui', () => ({ QuietAction: 'QuietAction' }))
vi.mock('@tides/ui/theme', async () => {
  const { darkColors } = await import('@tides/styleguide')
  return { useTheme: () => ({ scheme: 'dark', colors: darkColors }), byScheme: <T,>(factory: (colors: typeof darkColors) => T) => () => factory(darkColors) }
})
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
import { DiaryPageError } from './diary-page-error'

describe('[DiaryPageError]', () => {
  it('Given a failed page, should show one soft line and a retry that asks again', () => {
    const onRetry = vi.fn()
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(DiaryPageError, { onRetry })) })

    const lines = tree.root.findAllByType('Text' as never).map((node) => node.children.join(''))
    expect(lines).toEqual(['echoes.error'])
    const retry = tree.root.findByType('QuietAction' as never)
    expect(retry.props.label).toBe('echoes.retry')
    retry.props.onPress()
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
