import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native', () => ({
  StyleSheet: { create: (s: unknown) => s, absoluteFillObject: {} },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { stylesFor } from './styles'

describe('[settings-list styles] no-blur fallback sheet', () => {
  it('Given Light, should cast no shadow so no grey band sits above the sheet', () => {
    const fallbackFill = stylesFor('light').fallbackFill as Record<string, unknown>
    expect(fallbackFill.shadowOpacity).toBe(0)
    expect(fallbackFill.elevation).toBe(0)
    expect(fallbackFill.shadowColor).toBeUndefined()
  })

  it('Given Dark, should keep the original lifted shadow', () => {
    expect(stylesFor('dark').fallbackFill).toMatchObject({
      shadowColor: '#000',
      shadowOpacity: 0.55,
      shadowRadius: 30,
      shadowOffset: { width: 0, height: -20 },
      elevation: 24,
    })
  })
})
