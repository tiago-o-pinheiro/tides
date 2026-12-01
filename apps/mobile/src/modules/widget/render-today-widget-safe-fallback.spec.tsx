import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

vi.mock('react-native-android-widget', () => ({ FlexWidget: 'FlexWidget' }))

import { colors } from '@tides/styleguide'
import { renderTodayWidgetSafeFallback } from './render-today-widget-safe-fallback'
import { SKY_WIDGET_TAP_DESTINATION } from './sky-widget-config'

type Node = { type: string; props: Record<string, unknown> }

describe('[renderTodayWidgetSafeFallback]', () => {
  it('Given the real tree threw, should still hand back a plate that is still tappable rather than a frozen last frame', () => {
    const element = renderTodayWidgetSafeFallback() as unknown as Node

    expect(element.type).toBe('FlexWidget')
    expect(element.props.clickActionData).toEqual({ uri: SKY_WIDGET_TAP_DESTINATION })
  })

  it('Given the two things known to throw are the SVG builder and the colour parser, should touch neither — the fallback uses the raw hex token and holds no children', () => {
    const element = renderTodayWidgetSafeFallback() as unknown as Node
    const style = element.props.style as Record<string, unknown>

    expect(style.backgroundColor).toBe(colors.background.base)
    expect(element.props.children).toBeUndefined()
  })
})
