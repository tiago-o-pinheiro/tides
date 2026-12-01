import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-android-widget', () => ({ FlexWidget: 'FlexWidget' }))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { renderSkyWidgetSafeFallback } from './render-sky-widget-safe-fallback'

describe('[renderSkyWidgetSafeFallback]', () => {
  it('Given it is called, should build a FlexWidget with no children and no SvgWidget in its tree', () => {
    const element = renderSkyWidgetSafeFallback() as unknown as { type: string; props: { children?: unknown } }

    expect(element.type).toBe('FlexWidget')
    expect(element.props.children).toBeUndefined()
  })

  it('Given it is called, should size to match_parent so it fills whatever the OS gave the widget', () => {
    const element = renderSkyWidgetSafeFallback() as unknown as {
      props: { style: { width: string; height: string } }
    }

    expect(element.props.style.width).toBe('match_parent')
    expect(element.props.style.height).toBe('match_parent')
  })

  it('Given it is called, should still route a tap to the app rather than trap the user on a frozen widget', () => {
    const element = renderSkyWidgetSafeFallback() as unknown as {
      props: { clickAction: string; clickActionData: { uri: string } }
    }

    expect(element.props.clickAction).toBe('OPEN_URI')
    expect(element.props.clickActionData.uri).toBe('tides://today')
  })
})
