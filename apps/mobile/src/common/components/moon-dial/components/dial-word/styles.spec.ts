import { describe, expect, it, vi } from 'vitest'
import { palettes } from '@tides/styleguide'

vi.mock('react-native', () => ({
  StyleSheet: { create: (s: unknown) => s },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { stylesFor } from './styles'

describe('[dial-word styles] text shadow', () => {
  it('Given Light, should carry no glow behind the word', () => {
    expect(stylesFor('light').word).toMatchObject({ textShadowColor: 'transparent', textShadowRadius: 0 })
  })

  it('Given Dark, should carry the hairline ink glow at radius 26', () => {
    expect(stylesFor('dark').word).toMatchObject({
      textShadowColor: palettes.dark.ink.hairline,
      textShadowRadius: 26,
    })
  })
})
