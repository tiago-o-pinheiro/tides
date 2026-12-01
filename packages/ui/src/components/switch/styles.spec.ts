import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native', () => ({
  StyleSheet: { create: (s: unknown) => s },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { styles } from './styles'

describe('[switch styles] vertical centring', () => {
  it('Given the knob lane, should centre via flexbox — never via a computed top offset', () => {
    const knobLane = styles.knobLane as {
      top: number
      bottom: number
      justifyContent: string
      position: string
    }
    expect(knobLane.position).toBe('absolute')
    expect(knobLane.top).toBe(0)
    expect(knobLane.bottom).toBe(0)
    expect(knobLane.justifyContent).toBe('center')
  })

  it('Given the knob lane, should carry no top-offset arithmetic that a font-scale change could unbalance', () => {
    const knobLane = styles.knobLane as Record<string, unknown>
    expect(knobLane).not.toHaveProperty('marginTop')
    expect(knobLane).not.toHaveProperty('paddingTop')
    expect(knobLane).not.toHaveProperty('height')
  })
})
