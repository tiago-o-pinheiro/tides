import { describe, expect, it, vi } from 'vitest'

const platform = vi.hoisted(() => ({ OS: 'android' as 'android' | 'ios' }))

vi.mock('react-native', () => ({
  Platform: {
    select: (options: { ios?: unknown; android?: unknown }) => options[platform.OS],
  },
  StyleSheet: { create: (s: unknown) => s, absoluteFillObject: {}, hairlineWidth: 1 },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { stylesFor } from './styles'

describe('[haze-host styles] band shadow', () => {
  it('Given Light on Android, should cast no elevation', () => {
    expect(stylesFor('light').band).toMatchObject({ elevation: 0 })
  })

  it('Given Dark on Android, should keep elevation 12', () => {
    expect(stylesFor('dark').band).toMatchObject({ elevation: 12 })
  })

  it('Given Light, should leave the ordering elevation on the root', () => {
    expect(stylesFor('light').root).toMatchObject({ elevation: 100 })
  })
})
